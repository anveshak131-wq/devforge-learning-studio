import { Env, getAuthenticatedSession } from '../_auth';
import { ALL_TRACKS } from '../../_serverData/data/courses';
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
 * GET /api/content/lesson?trackId=...&lessonId=...
 * Serves full lesson content (explanations, starter/solution code, tests, SQL schema).
 * Lessons at index >= 3 require an authenticated session with verified enrollment/promo/admin access.
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'content_lesson_get',
      maxRequests: 120,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded.', request);
    }

    const url = new URL(request.url);
    const trackIdParam = (url.searchParams.get('trackId') || '').trim().toLowerCase();
    const lessonIdParam = (url.searchParams.get('lessonId') || '').trim();

    if (!lessonIdParam) {
      return JSON_RESPONSE({ success: false, error: 'Missing lessonId parameter.' }, 400, request);
    }

    // Load KV custom/new overrides if available
    const [customLessons, newLessons] = env?.DEVFORGE_KV
      ? await Promise.all([
          env.DEVFORGE_KV.get('devforge_custom_lessons_v1', { type: 'json' }).catch(() => ({})),
          env.DEVFORGE_KV.get('devforge_new_lessons_v1', { type: 'json' }).catch(() => ({})),
        ])
      : [{}, {}];

    let matchedTrack: any = null;
    let matchedLesson: any = null;
    let lessonIndex = -1;

    for (const track of ALL_TRACKS) {
      if (trackIdParam && track.id.toLowerCase() !== trackIdParam && track.slug.toLowerCase() !== trackIdParam) {
        continue;
      }

      const idx = track.lessons.findIndex((l) => l.id === lessonIdParam || l.slug === lessonIdParam);
      if (idx >= 0) {
        matchedTrack = track;
        lessonIndex = idx;
        const baseLesson = track.lessons[idx];
        const custom = customLessons?.[baseLesson.id];
        if (custom) {
          const hasStaleStarter =
            typeof custom.initialCode === 'string' &&
            typeof custom.solutionCode === 'string' &&
            (custom.initialCode.includes('👉') ||
              (custom.initialCode.trim() === custom.solutionCode.trim() &&
                baseLesson.initialCode.trim() !== baseLesson.solutionCode.trim()));
          matchedLesson = hasStaleStarter
            ? { ...baseLesson, ...custom, initialCode: baseLesson.initialCode }
            : { ...baseLesson, ...custom };
        } else {
          matchedLesson = baseLesson;
        }
        break;
      }

      const addedList = Array.isArray(newLessons?.[track.id]) ? newLessons[track.id] : [];
      const addedIdx = addedList.findIndex((l: any) => l.id === lessonIdParam || l.slug === lessonIdParam);
      if (addedIdx >= 0) {
        matchedTrack = track;
        lessonIndex = track.lessons.length + addedIdx;
        matchedLesson = addedList[addedIdx];
        break;
      }
    }

    if (!matchedTrack || !matchedLesson) {
      return JSON_RESPONSE({ success: false, error: 'Lesson not found.' }, 404, request);
    }

    // Topics 1-3 (index 0, 1, 2) are free previews
    if (lessonIndex < 3) {
      return JSON_RESPONSE({ success: true, lesson: matchedLesson }, 200, request);
    }

    // Topics 4+ require authentication + verified entitlement in KV
    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user) {
      return JSON_RESPONSE(
        {
          success: false,
          requiresAuth: true,
          error: 'Authentication required to access full course lessons.',
        },
        401,
        request
      );
    }

    const user = session.user;
    const purchasedCourses = Array.isArray(user.purchasedCourses) ? user.purchasedCourses : [];
    const cleanTrackId = matchedTrack.id.toLowerCase();

    const hasAccess =
      Boolean(session.isSuperAdmin) ||
      user.hasPromoAccess === true ||
      purchasedCourses.includes(cleanTrackId) ||
      purchasedCourses.includes(matchedTrack.slug.toLowerCase()) ||
      purchasedCourses.includes('all') ||
      purchasedCourses.includes('*');

    if (!hasAccess) {
      return JSON_RESPONSE(
        {
          success: false,
          requiresPurchase: true,
          error: `Course purchase required to access "${matchedLesson.title}".`,
        },
        403,
        request
      );
    }

    return JSON_RESPONSE({ success: true, lesson: matchedLesson }, 200, request);
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to load lesson content.' },
      500,
      context?.request
    );
  }
};
