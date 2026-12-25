import { Env, getAuthenticatedSession } from './_auth';
import { dbEnsureUser } from './_commerce';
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

function computeTierName(xp: number): string {
  if (xp >= 2500) return 'Master';
  if (xp >= 1500) return 'Specialist';
  if (xp >= 500) return 'Practitioner';
  return 'Foundations';
}

/**
 * GET /api/leaderboard
 * Public read-only: merges real learner XP from Cloudflare D1 and Edge KV.
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;
    const mergedMap = new Map<string, any>();

    if (env && env.DEVFORGE_KV) {
      const kvLeaders =
        (await env.DEVFORGE_KV.get('devforge_global_leaderboard_v1', { type: 'json' }).catch(() => [])) || [];
      if (Array.isArray(kvLeaders)) {
        for (const row of kvLeaders) {
          if (row && row.userId && Number(row.xp || 0) >= 0) {
            mergedMap.set(String(row.userId), row);
          }
        }
      }
    }

    if (env && env.EXAM_DB) {
      const d1Rows = await env.EXAM_DB.prepare(
        `SELECT u.id AS user_id, u.full_name, u.avatar_url, u.last_login_at,
                COALESCE(SUM(x.xp_delta), 0) AS total_xp,
                (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id) AS lessons_done
         FROM users u
         LEFT JOIN xp_events x ON x.user_id = u.id
         GROUP BY u.id
         HAVING total_xp > 0 OR lessons_done > 0
         ORDER BY total_xp DESC, lessons_done DESC
         LIMIT 100`
      )
        .all<any>()
        .catch(() => ({ results: [] }));

      for (const r of d1Rows.results || []) {
        const uid = String(r.user_id);
        const existing = mergedMap.get(uid);
        const xp = Math.max(Number(r.total_xp || 0), Number(existing?.xp || 0));
        const lessonsDone = Math.max(Number(r.lessons_done || 0), Number(existing?.lessonsDone || 0));
        const fullName = String(existing?.fullName || r.full_name || 'Learner').trim();
        mergedMap.set(uid, {
          userId: uid,
          fullName,
          avatarUrl: existing?.avatarUrl || r.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(fullName)}`,
          xp,
          lessonsDone,
          streakDays: Number(existing?.streakDays || 0),
          tierName: computeTierName(xp),
          updatedAt: existing?.updatedAt || r.last_login_at || new Date().toISOString(),
        });
      }
    }

    const leaders = Array.from(mergedMap.values())
      .filter((e) => Number(e.xp || 0) > 0 || Number(e.lessonsDone || 0) > 0)
      .sort((a, b) => Number(b.xp || 0) - Number(a.xp || 0) || Number(b.lessonsDone || 0) - Number(a.lessonsDone || 0))
      .slice(0, 100);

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

    let cleanStreak = Number(body.streakDays ?? 0);
    if (isNaN(cleanStreak) || cleanStreak < 0) cleanStreak = 0;
    if (cleanStreak > 365) cleanStreak = 365;

    let cleanLessons = Number(body.lessonsDone ?? 0);
    if (isNaN(cleanLessons) || cleanLessons < 0) cleanLessons = 0;
    if (cleanLessons > 4000) cleanLessons = 4000;

    await dbEnsureUser(env, sessionUser);

    const verifiedUserId = sessionUser.id;
    const verifiedName = String(sessionUser.fullName || sessionUser.email.split('@')[0])
      .replace(/[<>'"]/g, '')
      .trim()
      .substring(0, 50);

    const verifiedAvatar =
      sessionUser.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(verifiedName)}`;

    const existingLeaders: any[] =
      (await env.DEVFORGE_KV.get('devforge_global_leaderboard_v1', { type: 'json' }).catch(() => [])) || [];

    const existingEntry = existingLeaders.find((e) => e.userId === verifiedUserId);

    const finalXp = existingEntry ? Math.max(existingEntry.xp || 0, cleanXp) : cleanXp;
    const finalStreak = existingEntry ? Math.max(existingEntry.streakDays || 0, cleanStreak) : cleanStreak;
    const finalLessons = existingEntry ? Math.max(existingEntry.lessonsDone || 0, cleanLessons) : cleanLessons;
    const tierName = computeTierName(finalXp);

    const filtered = existingLeaders.filter((e) => e.userId !== verifiedUserId);
    filtered.push({
      userId: verifiedUserId,
      fullName: verifiedName,
      avatarUrl: verifiedAvatar,
      xp: finalXp,
      lessonsDone: finalLessons,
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
