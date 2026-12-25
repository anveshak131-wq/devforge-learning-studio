import { getAuthenticatedSession, Env } from '../_auth';
import { getUserActiveEntitlements } from '../_commerce';
import {
  buildDynamicExamFromD1,
  COOLDOWN_HOURS,
  evaluateExamEligibility,
  getExamStatusKvKey,
  isValidExamTrack,
  loadServerExamStatus,
} from '../_examBank';
import { checkRateLimit, createRateLimitResponse, getCorsHeaders } from '../_rateLimiter';

const JSON_RESPONSE = (data: any, status = 200, request?: Request) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...getCorsHeaders(request),
    },
  });

export const onRequestOptions = async (context: { request: Request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(context?.request) });
};

/**
 * POST /api/exams/start
 * Generates a dynamic proctored exam (or warm-up mock) server-side.
 * Never returns correctOptionIndex or explanation to the browser.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'exams_start_post',
      maxRequests: 15,
      windowSeconds: 300,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(
        rateLimit,
        'Too many exam start attempts. Please wait a few minutes.',
        request
      );
    }

    if (!env?.DEVFORGE_KV || !env?.EXAM_DB) {
      return JSON_RESPONSE({ success: false, error: 'Database service unavailable.' }, 500, request);
    }

    const body = (await request.json().catch(() => null)) as any;
    const trackId = String(body?.trackId || '').toLowerCase().trim();
    const isWarmupMock = body?.isWarmupMock === true;

    if (!isValidExamTrack(trackId)) {
      return JSON_RESPONSE(
        { success: false, error: `Invalid trackId "${trackId}". This track does not have a proctored exam bank.` },
        400,
        request
      );
    }

    const session = await getAuthenticatedSession(request, env);

    // Official proctored exam requires authentication, enrollment, and server eligibility
    let attemptNumber = 0;
    let userId = 'guest';
    let pendingStatusWrites: Promise<void>[] = [];

    if (!isWarmupMock) {
      if (!session.authenticated || !session.user) {
        return JSON_RESPONSE(
          {
            success: false,
            requiresAuth: true,
            error: 'Authentication required. Please sign in to start the official certification exam.',
          },
          401,
          request
        );
      }

      const user = session.user;
      userId = String(user.id);

      const ents = await getUserActiveEntitlements(env, user);
      const purchasedCourses = Array.isArray(user.purchasedCourses) ? user.purchasedCourses : [];
      const hasEnrollment =
        session.isSuperAdmin ||
        user.hasPromoAccess === true ||
        ents.hasAllAccess ||
        ents.ownedCourses.includes(trackId) ||
        purchasedCourses.includes(trackId) ||
        purchasedCourses.includes('all') ||
        purchasedCourses.includes('*');

      if (!hasEnrollment) {
        return JSON_RESPONSE(
          {
            success: false,
            requiresPurchase: true,
            error: `Course access required: Please unlock the ${trackId.toUpperCase()} course before taking the official certification exam.`,
          },
          403,
          request
        );
      }

      const isAdmin = Boolean(session.isSuperAdmin);
      const status = await loadServerExamStatus(env, user, trackId);
      if (ents.hasUnusedRetake && (!status.activeRetakePass || status.activeRetakePass.used)) {
        status.activeRetakePass = { used: false, grantedFromD1: true };
      }
      const eligibility = evaluateExamEligibility(status, isAdmin);

      if (!eligibility.canStart) {
        return JSON_RESPONSE(
          {
            success: false,
            reason: eligibility.reason,
            eligibility,
            error:
              eligibility.reason === 'max_attempts_reached'
                ? 'Maximum exam attempts reached (3/3).'
                : eligibility.reason === 'cooldown_active'
                ? 'Mandatory 6-hour study cooldown is currently active.'
                : 'A ₹49 re-examination pass is required for your next attempt.',
          },
          403,
          request
        );
      }

      attemptNumber = status.attemptsCount + 1;

      // Prepare attempt reservation, cooldown (students only), and retake pass consumption
      const now = Date.now();
      status.attemptsCount = attemptNumber;
      status.lastAttemptAt = new Date(now).toISOString();
      status.cooldownEndsAt = isAdmin
        ? null
        : new Date(now + COOLDOWN_HOURS * 60 * 60 * 1000).toISOString();

      if (!isAdmin && attemptNumber > 1 && status.activeRetakePass) {
        status.activeRetakePass = { ...status.activeRetakePass, used: true };
      }

      pendingStatusWrites = [
        env.DEVFORGE_KV.put(getExamStatusKvKey(user, trackId), JSON.stringify(status)),
      ];

      // Mark activeRetakePass used on user/session records and consume one retake entitlement in D1
      if (!isAdmin && attemptNumber > 1 && env.EXAM_DB) {
        pendingStatusWrites.push(
          env.EXAM_DB.prepare(
            `UPDATE entitlements
             SET status = 'consumed', updated_at = datetime('now')
             WHERE id = (
               SELECT id FROM entitlements
               WHERE user_id = ? AND scope_type = 'retake' AND status = 'active'
               ORDER BY created_at ASC LIMIT 1
             )`
          )
            .bind(userId)
            .run()
            .then(() => undefined)
            .catch(() => undefined)
        );
      }
      if (!isAdmin && attemptNumber > 1 && user.activeRetakePass && !user.activeRetakePass.used) {
        user.activeRetakePass = { ...user.activeRetakePass, used: true };
        if (session.token) {
          pendingStatusWrites.push(
            env.DEVFORGE_KV.put(`session:${session.token}`, JSON.stringify(user), {
              expirationTtl: 60 * 60 * 24 * 30,
            })
          );
        }
        if (user.email) {
          pendingStatusWrites.push(
            env.DEVFORGE_KV.put(`user:email:${String(user.email).trim().toLowerCase()}`, JSON.stringify(user))
          );
        }
      }
    } else if (session.authenticated && session.user) {
      userId = String(session.user.id);
    }

    // Build randomized exam directly from Cloudflare D1 using indexed point sampling (~12 KB RAM)
    const generated = await buildDynamicExamFromD1(env, trackId, isWarmupMock);

    const examSessionId = 'exs_' + crypto.randomUUID().replace(/-/g, '');
    const startedAtMs = Date.now();
    // Allow exam duration + 5 minutes grace for submission latency
    const expiresAtMs = startedAtMs + (generated.timeLimitSeconds + 300) * 1000;

    await Promise.all([
      ...pendingStatusWrites,
      env.DEVFORGE_KV.put(
        `exam_session:${examSessionId}`,
        JSON.stringify({
          examSessionId,
          userId,
          userEmail: session.user?.email || null,
          trackId,
          isWarmupMock,
          attemptNumber,
          startedAtMs,
          expiresAtMs,
          timeLimitSeconds: generated.timeLimitSeconds,
          answerKey: generated.answerKey,
          serverFocusViolations: 0,
          strikeLog: [],
          submittedAt: null,
        }),
        { expirationTtl: generated.timeLimitSeconds + 900 }
      ),
    ]);

    return JSON_RESPONSE(
      {
        success: true,
        examSessionId,
        attemptNumber,
        timeLimitSeconds: generated.timeLimitSeconds,
        title: generated.title,
        subtitle: generated.subtitle,
        questions: generated.questions,
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to start exam.' },
      500,
      context?.request
    );
  }
};
