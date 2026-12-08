import { Env, getAuthenticatedSession } from './_auth';
import { checkRateLimit, createRateLimitResponse, getCorsHeaders } from './_rateLimiter';

const JSON_RESPONSE = (data: any, status = 200, request?: Request) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...getCorsHeaders(request),
    },
  });

export const onRequestOptions = async (context: { request: Request }) => {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(context?.request),
  });
};

/**
 * GET /api/leaderboard
 * Public read-only: returns top global learners from Edge KV
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;
    let leaders: any[] = [];

    if (env && env.DEVFORGE_KV) {
      leaders = (await env.DEVFORGE_KV.get('devforge_global_leaderboard_v1', { type: 'json' }).catch(() => [])) || [];
    }

    return JSON_RESPONSE(
      {
        success: true,
        leaders,
        timestamp: new Date().toISOString(),
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE({ success: false, error: err?.message }, 500, context?.request);
  }
};

/**
 * POST /api/leaderboard
 * Submits user XP update to Edge KV with strict authentication, identity binding, and sanity bounds
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'leaderboard_post',
      maxRequests: 15,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(
        rateLimit,
        'Leaderboard update rate limit exceeded. You can only update leaderboard rankings up to 15 times per minute.',
        request
      );
    }

    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Authentication required. Please sign in to submit rankings to the global leaderboard.',
        },
        401,
        request
      );
    }

    const sessionUser = session.user;
    if (!env || !env.DEVFORGE_KV) {
      return JSON_RESPONSE({ success: false, error: 'Database service unavailable.' }, 500, request);
    }

    const body = (await request.json().catch(() => null)) as any;
    if (!body || body.xp === undefined) {
      return JSON_RESPONSE({ success: false, error: 'Missing xp value in request body.' }, 400, request);
    }

    const rawXp = Number(body.xp);
    if (isNaN(rawXp) || !Number.isFinite(rawXp) || rawXp < 0) {
      return JSON_RESPONSE({ success: false, error: 'Invalid XP value: must be a positive number.' }, 400, request);
    }

    if (rawXp > 25000) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Security alert: XP value exceeds maximum legitimate threshold (25,000 XP).',
        },
        400,
        request
      );
    }

    const cleanXp = Math.max(Math.floor(rawXp), Number(sessionUser.serverExamXp || 0));

    let cleanStreak = Number(body.streakDays || 1);
    if (isNaN(cleanStreak) || cleanStreak < 1) cleanStreak = 1;
    if (cleanStreak > 365) cleanStreak = 365;

    const verifiedUserId = sessionUser.id;
    const verifiedName = String(sessionUser.fullName || sessionUser.email.split('@')[0])
      .replace(/[<>'"]/g, '')
      .trim()
      .substring(0, 50);

    const verifiedAvatar =
      sessionUser.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(verifiedName)}`;

    let tierName = 'Foundations';
    if (cleanXp >= 2500) tierName = 'Master';
    else if (cleanXp >= 1500) tierName = 'Specialist';
    else if (cleanXp >= 500) tierName = 'Practitioner';

    const existingLeaders: any[] =
      (await env.DEVFORGE_KV.get('devforge_global_leaderboard_v1', { type: 'json' }).catch(() => [])) || [];

    const existingEntry = existingLeaders.find((e) => e.userId === verifiedUserId);

    const finalXp = existingEntry ? Math.max(existingEntry.xp, cleanXp) : cleanXp;
    const finalStreak = existingEntry ? Math.max(existingEntry.streakDays, cleanStreak) : cleanStreak;

    const filtered = existingLeaders.filter((e) => e.userId !== verifiedUserId);
    filtered.push({
      userId: verifiedUserId,
      fullName: verifiedName,
      avatarUrl: verifiedAvatar,
      xp: finalXp,
      streakDays: finalStreak,
      tierName,
      updatedAt: new Date().toISOString(),
    });

    filtered.sort((a, b) => b.xp - a.xp);
    const top100 = filtered.slice(0, 100);

    await env.DEVFORGE_KV.put('devforge_global_leaderboard_v1', JSON.stringify(top100));

    return JSON_RESPONSE(
      {
        success: true,
        message: 'Leaderboard updated successfully.',
        currentRank: top100.findIndex((e) => e.userId === verifiedUserId) + 1,
        xp: finalXp,
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE({ success: false, error: err?.message || 'Leaderboard update error' }, 500, context?.request);
  }
};
