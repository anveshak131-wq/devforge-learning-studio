import { Env, getAuthenticatedSession } from '../_auth';
import { fulfillVerifiedPayment, hmacSha256Hex, timingSafeEqualHex } from '../_commerce';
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
 * POST /api/payment/verify
 * Verifies Razorpay checkout signature + live Razorpay payment status, then runs idempotent D1/KV fulfillment.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'payment_verify',
      maxRequests: 20,
      windowSeconds: 600,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(
        rateLimit,
        'Payment verification rate limit exceeded. Please wait a few minutes before trying again.',
        request
      );
    }

    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user || !session.token) {
      return JSON_RESPONSE(
        {
          success: false,
          error: session.error || 'Authentication required: Please sign in to verify payment.',
        },
        401,
        request
      );
    }

    const keyId = env?.RAZORPAY_KEY_ID ? String(env.RAZORPAY_KEY_ID).trim() : '';
    const keySecret = env?.RAZORPAY_KEY_SECRET ? String(env.RAZORPAY_KEY_SECRET).trim() : '';
    if (!keyId || !keySecret) {
      return JSON_RESPONSE(
        { success: false, error: 'Server payment configuration error: missing Razorpay credentials.' },
        500,
        request
      );
    }
    if (!env?.EXAM_DB || !env?.DEVFORGE_KV) {
      return JSON_RESPONSE({ success: false, error: 'Storage service unavailable.' }, 500, request);
    }

    const body = (await request.json().catch(() => null)) as any;
    const paymentId = String(body?.paymentId || '').trim();
    const orderId = String(body?.orderId || '').trim();
    const signature = String(body?.signature || '').trim();

    if (!paymentId.startsWith('pay_') || !orderId.startsWith('order_') || !signature) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Payment verification rejected: valid Razorpay paymentId, orderId, and signature are required.',
        },
        400,
        request
      );
    }

    // 1. Cryptographic HMAC-SHA256 verification
    const expectedSig = await hmacSha256Hex(keySecret, `${orderId}|${paymentId}`);
    if (!timingSafeEqualHex(expectedSig, signature)) {
      return JSON_RESPONSE(
        { success: false, error: 'Invalid Razorpay payment signature. Unlock denied.' },
        400,
        request
      );
    }

    // 2. Confirm order ownership in D1
    const orderRow = await env.EXAM_DB.prepare(
      `SELECT * FROM orders WHERE razorpay_order_id = ? LIMIT 1`
    )
      .bind(orderId)
      .first<any>();

    if (!orderRow) {
      return JSON_RESPONSE(
        { success: false, error: 'Order record not found on server. Please retry checkout.' },
        404,
        request
      );
    }
    if (String(orderRow.user_id) !== String(session.user.id)) {
      return JSON_RESPONSE(
        { success: false, error: 'Access denied: Order does not belong to signed-in user.' },
        403,
        request
      );
    }

    // 3. Authoritative check against Razorpay Payments API
    const basicAuth = 'Basic ' + btoa(`${keyId}:${keySecret}`);
    const rzpRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: {
        Authorization: basicAuth,
        'User-Agent': 'DevForge-Payment-Verifier/2.0',
      },
    });
    if (!rzpRes.ok) {
      const errData: any = await rzpRes.json().catch(() => null);
      return JSON_RESPONSE(
        { success: false, error: errData?.error?.description || 'Razorpay rejected payment verification.' },
        400,
        request
      );
    }

    let rzpPayment: any = await rzpRes.json();

    if (rzpPayment.order_id && rzpPayment.order_id !== orderId) {
      return JSON_RESPONSE({ success: false, error: 'Order ID mismatch on Razorpay payment.' }, 400, request);
    }

    // Auto-capture if payment arrived in 'authorized' state so receipts, email, and refunds work cleanly
    if (rzpPayment.status === 'authorized') {
      const capRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/capture`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: basicAuth,
          'User-Agent': 'DevForge-Payment-Capture/2.0',
        },
        body: JSON.stringify({ amount: Number(orderRow.amount_paise), currency: 'INR' }),
      });
      if (capRes.ok) {
        rzpPayment = await capRes.json();
      }
    }

    if (rzpPayment.status !== 'captured') {
      const nowIso = new Date().toISOString();
      await env.EXAM_DB.prepare(
        `INSERT INTO payments (id, order_id, razorpay_order_id, user_id, user_email, amount_inr, amount_paise, currency, method, status, error_description, signature_verified, webhook_verified, raw_payload_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', ?, 'failed', ?, 1, 0, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET status = excluded.status, error_description = excluded.error_description, updated_at = excluded.updated_at`
      )
        .bind(
          paymentId,
          orderRow.id,
          orderId,
          orderRow.user_id,
          orderRow.user_email,
          Number(rzpPayment.amount || 0) / 100,
          Number(rzpPayment.amount || 0),
          rzpPayment.method ? String(rzpPayment.method).toUpperCase() : 'ONLINE',
          `Unconfirmed payment status: ${rzpPayment.status}`,
          JSON.stringify(rzpPayment),
          nowIso,
          nowIso
        )
        .run()
        .catch(() => {});

      return JSON_RESPONSE(
        {
          success: false,
          error: `Payment was not captured (status: ${rzpPayment.status}). No access was unlocked.`,
        },
        400,
        request
      );
    }

    const result = await fulfillVerifiedPayment(env, {
      razorpayOrderId: orderId,
      paymentId,
      signatureVerified: true,
      webhookVerified: false,
      rzpPaymentData: rzpPayment,
      sessionToken: session.token,
    });

    if (!result.ok) {
      return JSON_RESPONSE({ success: false, error: result.error }, result.status || 400, request);
    }

    return JSON_RESPONSE(
      {
        success: true,
        alreadyFulfilled: result.alreadyFulfilled,
        user: result.user,
        purchasedCourses: result.user?.purchasedCourses || [],
        purchasedProjects: result.user?.purchasedProjects || [],
        receipt: result.receipt,
        message: 'Payment verified and access granted successfully!',
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Payment verification failure' },
      500,
      context?.request
    );
  }
};
