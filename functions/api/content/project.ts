import { Env, getAuthenticatedSession } from '../_auth';
import { ALL_PROJECTS } from '../../_serverData/data/projects';
import { doesTrackUnlockProject } from '../_pricing';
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
 * GET /api/content/project?id=...
 * Serves full guided project milestones, starter/solution code, tests, and SQL schemas
 * strictly to authenticated users who purchased the project (or bundle / promo / admin).
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'content_project_get',
      maxRequests: 120,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded.', request);
    }

    const url = new URL(request.url);
    const idParam = (url.searchParams.get('id') || '').trim();
    if (!idParam) {
      return JSON_RESPONSE({ success: false, error: 'Missing project id parameter.' }, 400, request);
    }

    const project = ALL_PROJECTS.find((p) => p.id === idParam || p.slug === idParam);
    if (!project) {
      return JSON_RESPONSE({ success: false, error: 'Guided project not found.' }, 404, request);
    }

    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user) {
      return JSON_RESPONSE(
        {
          success: false,
          requiresAuth: true,
          error: 'Authentication required to access guided project workspaces.',
        },
        401,
        request
      );
    }

    const user = session.user;
    const purchasedCourses = Array.isArray(user.purchasedCourses) ? user.purchasedCourses : [];
    const purchasedProjects = Array.isArray(user.purchasedProjects) ? user.purchasedProjects : [];
    const hasAccess =
      Boolean(session.isSuperAdmin) ||
      user.hasPromoAccess === true ||
      purchasedProjects.includes(project.id) ||
      purchasedProjects.includes(project.slug) ||
      purchasedProjects.includes('all') ||
      purchasedProjects.includes('*') ||
      purchasedCourses.includes('all') ||
      purchasedCourses.includes('*') ||
      doesTrackUnlockProject(purchasedCourses, project);

    if (!hasAccess) {
      return JSON_RESPONSE(
        {
          success: false,
          requiresPurchase: true,
          error: `Purchase required to access "${project.title}".`,
        },
        403,
        request
      );
    }

    return JSON_RESPONSE({ success: true, project }, 200, request);
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to load project content.' },
      500,
      context?.request
    );
  }
};
