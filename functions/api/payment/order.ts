import { Env, getAuthenticatedSession } from '../_auth';
import { resolveCheckoutQuote } from '../_pricing';
import { dbEnsureUser, getUserActiveEntitlements } from '../_commerce';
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
 * Creates an authoritative Razorpay Order from server-side pricing config after checking
 * duplicates, ownership, 30-day upgrade eligibility, and Founder spot availability.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'payment_order_create',
      maxRequests: 25,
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

    const keyId = env?.RAZORPAY_KEY_ID ? String(env.RAZORPAY_KEY_ID).trim() : '';
    const keySecret = env?.RAZORPAY_KEY_SECRET ? String(env.RAZORPAY_KEY_SECRET).trim() : '';
    if (!keyId || !keySecret) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Server payment configuration error: RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be configured.',
        },
        500,
        request
      );
    }

    if (!env?.DEVFORGE_KV || !env?.EXAM_DB) {
      return JSON_RESPONSE({ success: false, error: 'Database storage service unavailable.' }, 500, request);
    }

    const user = session.user;
    await dbEnsureUser(env, user);

    const body = (await request.json().catch(() => null)) as any;
    const activeEntitlements = await getUserActiveEntitlements(env, user);

    const quoteRes = await resolveCheckoutQuote(
      env,
      user,
      {
        productCode: body?.productCode,
        itemType: body?.itemType,
        itemId: body?.itemId,
        selectedCourses: Array.isArray(body?.selectedCourses) ? body.selectedCourses : undefined,
      },
      activeEntitlements
    );

    if (!quoteRes.ok) {
      return JSON_RESPONSE(
        { success: false, error: quoteRes.error },
        quoteRes.status || 400,
        request
      );
    }

    const quote = quoteRes.quote;
    const internalOrderId = `ord_${Date.now()}_${crypto.randomUUID().replace(/-/g, '').slice(0, 8)}`;
    const basicAuth = 'Basic ' + btoa(`${keyId}:${keySecret}`);

    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: basicAuth,
        'User-Agent': 'DevForge-Order-Creator/2.0',
      },
      body: JSON.stringify({
        amount: quote.amountPaise,
        currency: 'INR',
        receipt: internalOrderId,
        payment_capture: 1,
        notes: {
          internalOrderId,
          productCode: quote.storedProductCode,
          itemType: quote.itemType,
          itemId: quote.itemId,
          selectedCourses: quote.selectedCourses.join(','),
          userId: String(user.id),
          userEmail: String(user.email || '').toLowerCase(),
          buyerName: String(user.fullName || ''),
          isFounder: quote.isFounder ? '1' : '0',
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

    const nowIso = new Date().toISOString();
    await env.EXAM_DB.prepare(
      `INSERT INTO orders (id, user_id, user_email, product_code, item_type, item_id, selected_courses_json, item_title, amount_inr, amount_paise, currency, is_founder, status, razorpay_order_id, notes_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'INR', ?, 'created', ?, ?, ?, ?)`
    )
      .bind(
        internalOrderId,
        String(user.id),
        String(user.email || '').toLowerCase(),
        quote.storedProductCode,
        quote.itemType,
        quote.itemId,
        JSON.stringify(quote.selectedCourses),
        quote.itemTitle,
        quote.amountInr,
        quote.amountPaise,
        quote.isFounder ? 1 : 0,
        rzpOrder.id,
        JSON.stringify(rzpOrder.notes || {}),
        nowIso,
        nowIso
      )
      .run();

    return JSON_RESPONSE(
      {
        success: true,
        internalOrderId,
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        amountInr: quote.amountInr,
        currency: 'INR',
        keyId,
        productCode: quote.storedProductCode,
        itemType: quote.itemType,
        itemId: quote.itemId,
        selectedCourses: quote.selectedCourses,
        itemTitle: quote.itemTitle,
        isFounder: quote.isFounder,
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to initiate payment order.' },
      500,
      context?.request
    );
  }
};
