import { getAuthenticatedSession, Env } from '../_auth';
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
 * POST /api/exams/strike
 * Records focus/fullscreen/tab-switch violations directly onto the KV exam session
 * so clients cannot tamper with focusViolations at submit time.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'exams_strike_post',
      maxRequests: 60,
      windowSeconds: 300,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Too many strike reports.', request);
    }

    if (!env?.DEVFORGE_KV) {
      return JSON_RESPONSE({ success: false, error: 'Database service unavailable.' }, 500, request);
    }

    const body = (await request.json().catch(() => null)) as any;
    const examSessionId = String(body?.examSessionId || '').trim();
    const reason = String(body?.reason || 'focus_lost').trim().slice(0, 64);

    if (!examSessionId || !/^exs_[a-f0-9-]+$/i.test(examSessionId)) {
      return JSON_RESPONSE({ success: false, error: 'Invalid examSessionId.' }, 400, request);
    }

    const examSession = await env.DEVFORGE_KV.get(`exam_session:${examSessionId}`, { type: 'json' }).catch(
      () => null
    );
    if (!examSession) {
      return JSON_RESPONSE({ success: false, error: 'Exam session not found.' }, 404, request);
    }

    if (examSession.submittedAt || examSession.isWarmupMock) {
      return JSON_RESPONSE(
        {
          success: true,
          serverFocusViolations: Number(examSession.serverFocusViolations || 0),
          flagged: Number(examSession.serverFocusViolations || 0) >= 3,
        },
        200,
        request
      );
    }

    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user) {
      return JSON_RESPONSE({ success: false, error: 'Authentication required.' }, 401, request);
    }
    if (String(examSession.userId) !== String(session.user.id)) {
      return JSON_RESPONSE({ success: false, error: 'Forbidden.' }, 403, request);
    }

    const nowMs = Date.now();
    const lastStrikeMs = Number(examSession.lastStrikeAtMs || 0);
    // Server-side 400ms debounce matching client multi-event fire (visibilitychange + blur)
    if (nowMs - lastStrikeMs < 400) {
      const current = Number(examSession.serverFocusViolations || 0);
      return JSON_RESPONSE(
        { success: true, serverFocusViolations: current, flagged: current >= 3 },
        200,
        request
      );
    }

    const nextCount = Number(examSession.serverFocusViolations || 0) + 1;
    const existingLog = Array.isArray(examSession.strikeLog) ? examSession.strikeLog : [];
    const updatedSession = {
      ...examSession,
      serverFocusViolations: nextCount,
      lastStrikeAtMs: nowMs,
      strikeLog: [...existingLog.slice(-19), { reason, at: new Date(nowMs).toISOString() }],
    };

    const remainingTtl = Math.max(
      120,
      Math.ceil((Number(examSession.expiresAtMs || nowMs + 900000) - nowMs) / 1000) + 600
    );
    await env.DEVFORGE_KV.put(`exam_session:${examSessionId}`, JSON.stringify(updatedSession), {
      expirationTtl: remainingTtl,
    });

    return JSON_RESPONSE(
      {
        success: true,
        serverFocusViolations: nextCount,
        flagged: nextCount >= 3,
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to record strike.' },
      500,
      context?.request
    );
  }
};
