import { Env, getAuthenticatedSession } from '../_auth';
import { resolveAuthoritativePrice } from '../_pricing';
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
 * POST /api/payment/order
 * Creates an authoritative Razorpay Order bound to the authenticated userId and server-side INR price.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'payment_order_create',
      maxRequests: 15,
      windowSeconds: 300,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(
        rateLimit,
        'Too many checkout attempts. Please wait a few minutes before trying again.',
        request
      );
    }

    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Authentication required: Please sign in before initiating payment.',
        },
        401,
        request
      );
    }

    const keySecret = env.RAZORPAY_KEY_SECRET;
    if (!keySecret || typeof keySecret !== 'string' || !keySecret.trim()) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Server payment configuration error: RAZORPAY_KEY_SECRET is not configured.',
        },
        500,
        request
      );
    }

    if (!env?.DEVFORGE_KV) {
      return JSON_RESPONSE({ success: false, error: 'Storage service unavailable.' }, 500, request);
    }

    const body = (await request.json().catch(() => null)) as any;
    const itemType = String(body?.itemType || '').trim();
    const itemId = String(body?.itemId || '').trim();

    const resolved = resolveAuthoritativePrice(itemType, itemId);
    if (!resolved) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Invalid purchase itemType or itemId.',
        },
        400,
        request
      );
    }

    const keyId = env.RAZORPAY_KEY_ID || 'rzp_live_U0kHC7jXJDBq6g';
    const basicAuth = 'Basic ' + btoa(`${keyId}:${keySecret.trim()}`);
    const receiptRef = `df_ord_${Date.now()}_${crypto.randomUUID().slice(0, 6)}`;

    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: basicAuth,
        'User-Agent': 'DevForge-Order-Creator/1.0',
      },
      body: JSON.stringify({
        amount: resolved.amountPaise,
        currency: 'INR',
        receipt: receiptRef,
        notes: {
          itemType: resolved.itemType,
          itemId: resolved.itemId,
          userId: String(session.user.id),
          userEmail: String(session.user.email || ''),
        },
      }),
    });

    if (!rzpRes.ok) {
      const errData: any = await rzpRes.json().catch(() => null);
      return JSON_RESPONSE(
        {
          success: false,
          error: errData?.error?.description || 'Failed to create Razorpay order.',
        },
        400,
        request
      );
    }

    const rzpOrder: any = await rzpRes.json();
    if (!rzpOrder || !rzpOrder.id) {
      return JSON_RESPONSE(
        { success: false, error: 'Invalid response from Razorpay order service.' },
        500,
        request
      );
    }

    await env.DEVFORGE_KV.put(
      `order:${rzpOrder.id}`,
      JSON.stringify({
        orderId: rzpOrder.id,
        userId: String(session.user.id),
        userEmail: String(session.user.email || '').toLowerCase(),
        itemType: resolved.itemType,
        itemId: resolved.itemId,
        itemTitle: resolved.itemTitle,
        amountInr: resolved.amountInr,
        amountPaise: resolved.amountPaise,
        currency: 'INR',
        createdAt: new Date().toISOString(),
        fulfilled: false,
      }),
      { expirationTtl: 60 * 60 * 24 }
    );

    return JSON_RESPONSE(
      {
        success: true,
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: 'INR',
        keyId,
        itemType: resolved.itemType,
        itemId: resolved.itemId,
        itemTitle: resolved.itemTitle,
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to create payment order.' },
      500,
      context?.request
    );
  }
};
