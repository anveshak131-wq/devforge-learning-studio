import { Env, getAuthenticatedSession } from '../_auth';
import { computeOrderCompletionPercent } from '../_commerce';
import { PRICING_CATALOG } from '../_pricing';
import { checkRateLimit, createRateLimitResponse, getCorsHeaders } from '../_rateLimiter';

const JSON_RESPONSE = (data: any, status = 200, request?: Request) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...getCorsHeaders(request) },
  });

export const onRequestOptions = async (context: { request: Request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(context?.request) });
};

/**
 * POST /api/payment/refund-request
 * User submits a self-service refund request from My Purchases.
 * Checks 7-day window and <20% completion eligibility on server; never auto-grants refund until admin approval + Razorpay processing.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rl = checkRateLimit(request, { keyPrefix: 'refund_request', maxRequests: 10, windowSeconds: 600 });
    if (!rl.allowed) return createRateLimitResponse(rl, 'Too many refund requests. Please wait.', request);

    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user) {
      return JSON_RESPONSE({ success: false, error: 'Authentication required.' }, 401, request);
    }
    if (!env?.EXAM_DB) {
      return JSON_RESPONSE({ success: false, error: 'D1 unavailable.' }, 500, request);
    }

    const body = (await request.json().catch(() => null)) as any;
    const orderId = String(body?.orderId || '').trim();
    const reason = String(body?.reason || '').trim();

    if (!orderId || reason.length < 5) {
      return JSON_RESPONSE(
        { success: false, error: 'Order ID and a brief refund reason (min 5 characters) are required.' },
        400,
        request
      );
    }

    const order = await env.EXAM_DB.prepare(
      `SELECT o.*, r.receipt_number, r.payment_id
       FROM orders o
       LEFT JOIN receipts r ON r.order_id = o.id
       WHERE (o.id = ? OR o.razorpay_order_id = ?) AND o.user_id = ?
       LIMIT 1`
    )
      .bind(orderId, orderId, String(session.user.id))
      .first<any>();

    if (!order || order.status !== 'paid' || !order.payment_id) {
      return JSON_RESPONSE({ success: false, error: 'Eligible paid order not found.' }, 404, request);
    }

    const existingPending = await env.EXAM_DB.prepare(
      `SELECT id, status FROM refund_requests WHERE order_id = ? AND status IN ('pending', 'approved', 'processed') LIMIT 1`
    )
      .bind(order.id)
      .first<any>();

    if (existingPending) {
      return JSON_RESPONSE(
        { success: false, error: `A refund request already exists for this order (${existingPending.status}).` },
        400,
        request
      );
    }

    const paidAt = order.paid_at || order.created_at;
    const ageDays = (Date.now() - new Date(paidAt).getTime()) / (1000 * 60 * 60 * 24);
    const completionPercent = await computeOrderCompletionPercent(env, String(session.user.id), order);
    const eligible =
      ageDays <= PRICING_CATALOG.refundWindowDays &&
      completionPercent < PRICING_CATALOG.refundMaxCompletionPercent;

    if (!eligible) {
      return JSON_RESPONSE(
        {
          success: false,
          error:
            ageDays > PRICING_CATALOG.refundWindowDays
              ? `Self-service refunds are allowed within ${PRICING_CATALOG.refundWindowDays} days of purchase.`
              : `Not eligible for refund: ${completionPercent}% completed (must be under ${PRICING_CATALOG.refundMaxCompletionPercent}%).`,
        },
        400,
        request
      );
    }

    const reqId = 'rreq_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    const nowIso = new Date().toISOString();

    await env.EXAM_DB.batch([
      env.EXAM_DB.prepare(
        `INSERT INTO refund_requests (id, order_id, payment_id, receipt_number, user_id, user_email, reason, completion_percent, eligible, source, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 'self_service', 'pending', ?, ?)`
      ).bind(
        reqId,
        order.id,
        order.payment_id,
        order.receipt_number || order.id,
        String(session.user.id),
        String(session.user.email || '').toLowerCase(),
        reason.slice(0, 500),
        completionPercent,
        nowIso,
        nowIso
      ),
      env.EXAM_DB.prepare(
        `UPDATE receipts SET status = 'refund_pending' WHERE order_id = ? AND status = 'paid'`
      ).bind(order.id),
    ]);

    return JSON_RESPONSE(
      {
        success: true,
        refundRequest: {
          id: reqId,
          orderId: order.id,
          receiptNumber: order.receipt_number,
          completionPercent,
          eligible: true,
          status: 'pending',
          createdAt: nowIso,
        },
        message: 'Refund request submitted. An admin will review and process it via Razorpay.',
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to submit refund request.' },
      500,
      context?.request
    );
  }
};
