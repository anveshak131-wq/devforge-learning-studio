import { Env, verifyAdminSession } from './_auth';
import { ALL_TRACKS } from '../_serverData/data/courses';
import { checkRateLimit, createRateLimitResponse, getCorsHeaders } from './_rateLimiter';

const FREE_PREVIEW_LESSON_IDS = new Set<string>(
  ALL_TRACKS.flatMap((track) => track.lessons.slice(0, 3).map((l) => l.id))
);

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

function sanitizeLessonToMetadata(l: any) {
  if (!l || typeof l !== 'object') return l;
  return {
    id: l.id,
    title: l.title,
    slug: l.slug,
    language: l.language,
    category: l.category,
    difficulty: l.difficulty,
    tier: l.tier,
    tierName: l.tierName,
    estimatedMinutes: l.estimatedMinutes,
    xp: l.xp,
    description: l.description,
    concepts: Array.isArray(l.concepts) ? l.concepts : [],
    explanationMarkdown: '',
    analogy: '',
    workedExample: { title: '', code: '', explanation: '', expectedOutput: '' },
    initialCode: '',
    solutionCode: '',
    exerciseSteps: [],
    hints: [],
    testCases: [],
    requiresServerContent: true,
    contentVersion: l.contentVersion,
    requiredVersion: l.requiredVersion,
    updatedAt: l.updatedAt,
  };
}

export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'lessons_get',
      maxRequests: 60,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded: too many curriculum requests.', request);
    }

    if (!env || !env.DEVFORGE_KV) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'DEVFORGE_KV binding is missing or unavailable.',
        },
        500,
        request
      );
    }

    const [customLessons, newLessons, deletedLessons, adminAuth] = await Promise.all([
      env.DEVFORGE_KV.get('devforge_custom_lessons_v1', { type: 'json' }).catch(() => null),
      env.DEVFORGE_KV.get('devforge_new_lessons_v1', { type: 'json' }).catch(() => null),
      env.DEVFORGE_KV.get('devforge_deleted_lessons_v1', { type: 'json' }).catch(() => null),
      verifyAdminSession(request, env),
    ]);

    let outCustom = customLessons || {};
    let outNew = newLessons || {};

    // Non-admins receive only metadata for paid KV custom/new lessons; full bodies load via /api/content/lesson.
    // Free-preview topics (first 3 lessons of each track) stay intact so their overrides & slides render immediately.
    if (!adminAuth.authorized) {
      outCustom = Object.fromEntries(
        Object.entries(outCustom).map(([k, v]) => [
          k,
          FREE_PREVIEW_LESSON_IDS.has(k) ? v : sanitizeLessonToMetadata(v),
        ])
      );
      outNew = Object.fromEntries(
        Object.entries(outNew).map(([trackId, list]) => [
          trackId,
          Array.isArray(list) ? list.map(sanitizeLessonToMetadata) : [],
        ])
      );
    }

    return JSON_RESPONSE(
      {
        success: true,
        customLessons: outCustom,
        newLessons: outNew,
        deletedLessons: deletedLessons || [],
        updatedAt: Date.now(),
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      {
        success: false,
        error: err?.message || 'Failed to fetch lessons from Cloudflare KV',
      },
      500,
      context?.request
    );
  }
};

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'lessons_post',
      maxRequests: 20,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded: too many curriculum update attempts.', request);
    }

    const auth = await verifyAdminSession(request, env);
    if (!auth.authorized) {
      return JSON_RESPONSE(
        {
          success: false,
          error: auth.error || 'Unauthorized: Valid SuperAdmin session required to alter curriculum data.',
        },
        401,
        request
      );
    }

    if (!env || !env.DEVFORGE_KV) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'DEVFORGE_KV binding is missing or unavailable.',
        },
        500,
        request
      );
    }

    const body = (await request.json().catch(() => null)) as any;
    if (!body) {
      return JSON_RESPONSE({ success: false, error: 'Invalid JSON payload' }, 400, request);
    }

    if (body.sync === true || body.batch === true) {
      const existingCustom = (await env.DEVFORGE_KV.get('devforge_custom_lessons_v1', { type: 'json' }).catch(() => null)) || {};
      const existingNew = (await env.DEVFORGE_KV.get('devforge_new_lessons_v1', { type: 'json' }).catch(() => null)) || {};
      const existingDeleted = (await env.DEVFORGE_KV.get('devforge_deleted_lessons_v1', { type: 'json' }).catch(() => null)) || [];

      const mergedCustom = { ...existingCustom, ...(body.customLessons || {}) };
      const mergedNew = { ...existingNew, ...(body.newLessons || {}) };
      const mergedDeleted = Array.isArray(body.deletedLessons) ? body.deletedLessons : existingDeleted;

      await Promise.all([
        env.DEVFORGE_KV.put('devforge_custom_lessons_v1', JSON.stringify(mergedCustom)),
        env.DEVFORGE_KV.put('devforge_new_lessons_v1', JSON.stringify(mergedNew)),
        env.DEVFORGE_KV.put('devforge_deleted_lessons_v1', JSON.stringify(mergedDeleted)),
      ]);

      return JSON_RESPONSE(
        {
          success: true,
          message: 'Successfully synchronized curriculum to Cloudflare KV',
          customCount: Object.keys(mergedCustom).length,
        },
        200,
        request
      );
    }

    if (body.restoreLessonId) {
      const restoreId = String(body.restoreLessonId).trim();
      if (!restoreId) {
        return JSON_RESPONSE({ success: false, error: 'Missing restoreLessonId' }, 400, request);
      }

      const [customLessons, deletedLessons] = await Promise.all([
        env.DEVFORGE_KV.get('devforge_custom_lessons_v1', { type: 'json' }).catch(() => null),
        env.DEVFORGE_KV.get('devforge_deleted_lessons_v1', { type: 'json' }).catch(() => null),
      ]);

      const currentCustom = customLessons || {};
      delete currentCustom[restoreId];

      const currentDeleted = Array.isArray(deletedLessons)
        ? deletedLessons.filter((id: string) => id !== restoreId)
        : [];

      await Promise.all([
        env.DEVFORGE_KV.put('devforge_custom_lessons_v1', JSON.stringify(currentCustom)),
        env.DEVFORGE_KV.put('devforge_deleted_lessons_v1', JSON.stringify(currentDeleted)),
      ]);

      return JSON_RESPONSE({ success: true, restoredId: restoreId }, 200, request);
    }

    if (body.lesson && body.lesson.id) {
      const lesson = body.lesson;
      const trackId = body.trackId || 'python';

      const [customLessons, newLessons] = await Promise.all([
        env.DEVFORGE_KV.get('devforge_custom_lessons_v1', { type: 'json' }).catch(() => null),
        env.DEVFORGE_KV.get('devforge_new_lessons_v1', { type: 'json' }).catch(() => null),
      ]);

      const currentCustom = customLessons || {};
      const currentNew = newLessons || {};

      if (currentNew[trackId]?.some((l: any) => l.id === lesson.id)) {
        currentNew[trackId] = currentNew[trackId].map((l: any) => (l.id === lesson.id ? lesson : l));
        await env.DEVFORGE_KV.put('devforge_new_lessons_v1', JSON.stringify(currentNew));
      } else {
        currentCustom[lesson.id] = lesson;
        await env.DEVFORGE_KV.put('devforge_custom_lessons_v1', JSON.stringify(currentCustom));
      }

      return JSON_RESPONSE(
        {
          success: true,
          savedId: lesson.id,
          title: lesson.title,
        },
        200,
        request
      );
    }

    return JSON_RESPONSE({ success: false, error: 'Unrecognized payload structure' }, 400, request);
  } catch (err: any) {
    return JSON_RESPONSE(
      {
        success: false,
        error: err?.message || 'Failed to save lesson to Cloudflare KV',
      },
      500,
      context?.request
    );
  }
};

export const onRequestDelete = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'lessons_delete',
      maxRequests: 15,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded: too many lesson deletion requests.', request);
    }

    const auth = await verifyAdminSession(request, env);
    if (!auth.authorized) {
      return JSON_RESPONSE(
        {
          success: false,
          error: auth.error || 'Unauthorized: Valid SuperAdmin session required to delete curriculum data.',
        },
        401,
        request
      );
    }

    if (!env || !env.DEVFORGE_KV) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'DEVFORGE_KV binding is missing or unavailable.',
        },
        500,
        request
      );
    }

    const url = new URL(request.url);
    const lessonId = url.searchParams.get('id');

    if (!lessonId) {
      return JSON_RESPONSE({ success: false, error: 'Missing lesson id' }, 400, request);
    }

    const [customLessons, deletedLessons] = await Promise.all([
      env.DEVFORGE_KV.get('devforge_custom_lessons_v1', { type: 'json' }).catch(() => null),
      env.DEVFORGE_KV.get('devforge_deleted_lessons_v1', { type: 'json' }).catch(() => null),
    ]);

    const currentCustom = customLessons || {};
    delete currentCustom[lessonId];

    const currentDeleted = deletedLessons || [];
    if (!currentDeleted.includes(lessonId)) {
      currentDeleted.push(lessonId);
    }

    await Promise.all([
      env.DEVFORGE_KV.put('devforge_custom_lessons_v1', JSON.stringify(currentCustom)),
      env.DEVFORGE_KV.put('devforge_deleted_lessons_v1', JSON.stringify(currentDeleted)),
    ]);

    return JSON_RESPONSE({ success: true, deletedId: lessonId }, 200, request);
  } catch (err: any) {
    return JSON_RESPONSE(
      {
        success: false,
        error: err?.message || 'Failed to delete lesson from Cloudflare KV',
      },
      500,
      context?.request
    );
  }
};
