import { Env, getAuthenticatedSession } from '../_auth';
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
 * GET /api/payment/receipt?id=pay_... or ?number=DF-RCP-2026-...
 * Strictly authenticated: only the purchasing user or an authorized SuperAdmin may view a receipt.
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'payment_receipt_get',
      maxRequests: 60,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded: too many receipt requests.', request);
    }

    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Authentication required: Sign in as the purchaser or SuperAdmin to view this receipt.',
        },
        401,
        request
      );
    }

    const url = new URL(request.url);
    const rawId = url.searchParams.get('id') || url.searchParams.get('number');

    if (!rawId || !rawId.trim()) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Receipt identifier parameter is required (e.g. ?id=pay_... or ?number=DF-RCP-2026-...).',
        },
        400,
        request
      );
    }

    const cleanId = rawId.trim();
    if (!/^[A-Za-z0-9_-]{3,64}$/.test(cleanId)) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Invalid receipt identifier format. Must match /^[A-Za-z0-9_-]{3,64}$/.',
        },
        400,
        request
      );
    }

    if (!env || !env.DEVFORGE_KV) {
      return JSON_RESPONSE({ success: false, error: 'Database service unavailable.' }, 500, request);
    }

    let receipt: any = await env.DEVFORGE_KV.get(`payment:${cleanId}`, { type: 'json' }).catch(() => null);
    if (!receipt) {
      receipt = await env.DEVFORGE_KV.get(`receipt:${cleanId.toUpperCase()}`, { type: 'json' }).catch(() => null);
    }
    if (!receipt && cleanId.startsWith('pay_')) {
      receipt = await env.DEVFORGE_KV.get(`receipt:${cleanId}`, { type: 'json' }).catch(() => null);
    }

    if (!receipt) {
      return JSON_RESPONSE(
        {
          success: false,
          error: `Payment receipt for "${cleanId}" not found in DevForge verification registry.`,
        },
        404,
        request
      );
    }

    const callerId = String(session.user.id || '');
    const callerEmail = String(session.user.email || '').trim().toLowerCase();
    const receiptOwnerId = String(receipt.userId || '');
    const receiptOwnerEmail = String(receipt.userEmail || '').trim().toLowerCase();

    const isOwner =
      (receiptOwnerId && receiptOwnerId === callerId) ||
      (receiptOwnerEmail && callerEmail && receiptOwnerEmail === callerEmail);

    if (!session.isSuperAdmin && !isOwner) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Access denied: You are not authorized to view this payment receipt.',
        },
        403,
        request
      );
    }

    return JSON_RESPONSE(
      {
        success: true,
        receipt,
        verifiedAt: new Date().toISOString(),
        issuer: 'DevForge Academy of Software Engineering',
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      {
        success: false,
        error: 'Receipt retrieval error: ' + (err?.message || 'Internal server error'),
      },
      500,
      context?.request
    );
  }
};
