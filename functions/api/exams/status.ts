import { getAuthenticatedSession, Env } from '../_auth';
import {
  createDefaultExamStatus,
  evaluateExamEligibility,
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
 * GET /api/exams/status?track=python|sql
 * Returns authoritative server-tracked exam attempts, cooldown, retake pass, and eligibility.
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'exams_status_get',
      maxRequests: 60,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded.', request);
    }

    const url = new URL(request.url);
    const trackId = (url.searchParams.get('track') || '').toLowerCase().trim();
    if (!isValidExamTrack(trackId)) {
      return JSON_RESPONSE(
        { success: false, error: `Invalid track parameter "${trackId}".` },
        400,
        request
      );
    }

    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user) {
      const def = createDefaultExamStatus(trackId);
      return JSON_RESPONSE(
        {
          success: true,
          authenticated: false,
          status: def,
          eligibility: evaluateExamEligibility(def),
        },
        200,
        request
      );
    }

    const isAdmin = Boolean(session.isSuperAdmin);
    const status = await loadServerExamStatus(env, session.user, trackId);
    const eligibility = evaluateExamEligibility(status, isAdmin);

    return JSON_RESPONSE(
      {
        success: true,
        authenticated: true,
        isAdmin,
        status,
        eligibility,
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to check exam status.' },
      500,
      context?.request
    );
  }
};
