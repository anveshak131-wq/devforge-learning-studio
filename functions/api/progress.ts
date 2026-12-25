import { Env, getAuthenticatedSession } from './_auth';
import { dbEnsureUser, syncProgressDeltaToD1 } from './_commerce';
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

function uniqueStrings(arr: any, max = 4000): string[] {
  if (!Array.isArray(arr)) return [];
  const out = new Set<string>();
  for (const item of arr) {
    if (typeof item === 'string' && item.trim()) {
      out.add(item.trim().slice(0, 128));
      if (out.size >= max) break;
    }
  }
  return Array.from(out);
}

function mergeUniqueStrings(a: any, b: any, max = 4000): string[] {
  const merged = new Set<string>(uniqueStrings(a, max));
  for (const item of uniqueStrings(b, max)) {
    merged.add(item);
    if (merged.size >= max) break;
  }
  return Array.from(merged);
}

function sanitizeStringRecord(rec: any, maxKeys = 500, maxValueLen = 12000): Record<string, string> {
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return {};
  const out: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(rec)) {
    if (typeof k === 'string' && k.trim() && typeof v === 'string') {
      out[k.trim().slice(0, 128)] = v.slice(0, maxValueLen);
      count++;
      if (count >= maxKeys) break;
    }
  }
  return out;
}

function mergeVersionMaps(existing: any, incoming: any): Record<string, number> {
  const out: Record<string, number> = {};
  for (const src of [existing, incoming]) {
    if (src && typeof src === 'object' && !Array.isArray(src)) {
      for (const [k, v] of Object.entries(src)) {
        const num = Number(v);
        if (typeof k === 'string' && k.trim() && Number.isFinite(num) && num >= 1) {
          const cleanKey = k.trim().slice(0, 128);
          out[cleanKey] = Math.max(out[cleanKey] || 0, Math.floor(num));
        }
      }
    }
  }
  return out;
}

function mergeProgressRecords(existing: any, incoming: any) {
  const e = existing && typeof existing === 'object' ? existing : {};
  const i = incoming && typeof incoming === 'object' ? incoming : {};

  const eUpdated = Number(e.progressUpdatedAt || 0);
  const iUpdated = Number(i.progressUpdatedAt || 0);
  const incomingIsNewer = iUpdated >= eUpdated;

  const existingCode = sanitizeStringRecord(e.savedCode);
  const incomingCode = sanitizeStringRecord(i.savedCode);
  const savedCode = incomingIsNewer
    ? { ...existingCode, ...incomingCode }
    : { ...incomingCode, ...existingCode };

  const existingHashes = sanitizeStringRecord(e.starterCodeHashes, 1000, 128);
  const incomingHashes = sanitizeStringRecord(i.starterCodeHashes, 1000, 128);
  const starterCodeHashes = incomingIsNewer
    ? { ...existingHashes, ...incomingHashes }
    : { ...incomingHashes, ...existingHashes };

  const lastActiveDate =
    typeof i.lastActiveDate === 'string' && (!e.lastActiveDate || i.lastActiveDate >= e.lastActiveDate)
      ? i.lastActiveDate
      : (e.lastActiveDate || '');

  return {
    xp: Math.min(500000, Math.max(0, Number(e.xp || 0), Number(i.xp || 0))),
    completedLessonIds: mergeUniqueStrings(e.completedLessonIds, i.completedLessonIds),
    completedMilestoneIds: mergeUniqueStrings(e.completedMilestoneIds, i.completedMilestoneIds),
    completedProjectIds: mergeUniqueStrings(e.completedProjectIds, i.completedProjectIds),
    streakDays: Math.max(0, Number(e.streakDays || 0), Number(i.streakDays || 0)),
    lastActiveDate,
    savedCode,
    unlockedBadgeIds: mergeUniqueStrings(e.unlockedBadgeIds, i.unlockedBadgeIds),
    diagnosedTier: i.diagnosedTier || e.diagnosedTier || 1,
    reviewedFlashcardIds: mergeUniqueStrings(e.reviewedFlashcardIds, i.reviewedFlashcardIds),
    completedBugIds: mergeUniqueStrings(e.completedBugIds, i.completedBugIds),
    completedDailySprintDates: mergeUniqueStrings(e.completedDailySprintDates, i.completedDailySprintDates),
    completedDailySprintIds: mergeUniqueStrings(e.completedDailySprintIds, i.completedDailySprintIds),
    streakFreezeActive: Boolean(incomingIsNewer ? i.streakFreezeActive : e.streakFreezeActive),
    completedSystemDesignLevelIds: mergeUniqueStrings(e.completedSystemDesignLevelIds, i.completedSystemDesignLevelIds),
    completedLessonVersions: mergeVersionMaps(e.completedLessonVersions, i.completedLessonVersions),
    starterCodeHashes,
    progressUpdatedAt: Math.max(Date.now(), eUpdated, iUpdated),
  };
}

/**
 * GET /api/progress
 * Returns the authenticated user's synced learning progress from Cloudflare KV.
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'progress_get',
      maxRequests: 60,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded.', request);
    }

    if (!env?.DEVFORGE_KV) {
      return JSON_RESPONSE({ success: false, error: 'DEVFORGE_KV binding is missing.' }, 500, request);
    }

    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user) {
      return JSON_RESPONSE({ success: false, error: 'Authentication required.' }, 401, request);
    }

    let progress: any = await env.DEVFORGE_KV.get(`progress:${session.user.id}`, { type: 'json' }).catch(() => null);
    if (env.EXAM_DB) {
      const [lpRows, ppRows, xpRow] = await Promise.all([
        env.EXAM_DB.prepare(`SELECT lesson_id FROM lesson_progress WHERE user_id = ?`).bind(String(session.user.id)).all<{ lesson_id: string }>().catch(() => ({ results: [] })),
        env.EXAM_DB.prepare(`SELECT milestone_id FROM project_progress WHERE user_id = ?`).bind(String(session.user.id)).all<{ milestone_id: string }>().catch(() => ({ results: [] })),
        env.EXAM_DB.prepare(`SELECT COALESCE(SUM(xp_delta), 0) AS total_xp FROM xp_events WHERE user_id = ?`).bind(String(session.user.id)).first<{ total_xp: number }>().catch(() => null),
      ]);
      const d1Lessons = (lpRows.results || []).map((r) => r.lesson_id);
      const d1Milestones = (ppRows.results || []).map((r) => r.milestone_id);
      const d1Xp = Number(xpRow?.total_xp || 0);
      if (d1Lessons.length > 0 || d1Milestones.length > 0 || d1Xp > 0) {
        progress = mergeProgressRecords(progress || {}, {
          xp: d1Xp,
          completedLessonIds: d1Lessons,
          completedMilestoneIds: d1Milestones,
        });
      }
    }
    return JSON_RESPONSE({ success: true, progress: progress || null }, 200, request);
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to load progress.' },
      500,
      context?.request
    );
  }
};

/**
 * POST /api/progress
 * Merges and persists the authenticated user's learning progress into Cloudflare KV.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'progress_post',
      maxRequests: 60,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded.', request);
    }

    if (!env?.DEVFORGE_KV) {
      return JSON_RESPONSE({ success: false, error: 'DEVFORGE_KV binding is missing.' }, 500, request);
    }

    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user) {
      return JSON_RESPONSE({ success: false, error: 'Authentication required.' }, 401, request);
    }

    const body = (await request.json().catch(() => null)) as any;
    const incoming = body?.progress;
    if (!incoming || typeof incoming !== 'object') {
      return JSON_RESPONSE({ success: false, error: 'Missing progress payload.' }, 400, request);
    }

    const key = `progress:${session.user.id}`;
    const existing = await env.DEVFORGE_KV.get(key, { type: 'json' }).catch(() => null);
    const merged = mergeProgressRecords(existing, incoming);

    await Promise.all([
      env.DEVFORGE_KV.put(key, JSON.stringify(merged)),
      dbEnsureUser(env, session.user).then(() => syncProgressDeltaToD1(env, session.user, existing, merged)),
    ]);
    return JSON_RESPONSE({ success: true, progress: merged }, 200, request);
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to save progress.' },
      500,
      context?.request
    );
  }
};
