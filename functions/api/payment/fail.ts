import { Env, getAuthenticatedSession } from '../_auth';
import { getCorsHeaders } from '../_rateLimiter';

const JSON_RESPONSE = (data: any, status = 200, request?: Request) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...getCorsHeaders(request) },
  });

export const onRequestOptions = async (context: { request: Request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(context?.request) });
};

/**
 * POST /api/payment/fail
 * Records a checkout payment failure/cancellation in D1 payments without unlocking any access.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;
    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user) {
      return JSON_RESPONSE({ success: false, error: 'Authentication required.' }, 401, request);
    }
    if (!env?.EXAM_DB) {
      return JSON_RESPONSE({ success: false, error: 'D1 unavailable.' }, 500, request);
    }

    const body = (await request.json().catch(() => null)) as any;
    const rzpOrderId = String(body?.orderId || '').trim();
    const paymentId = String(body?.paymentId || `fail_${crypto.randomUUID().slice(0, 10)}`).trim();
    const errorDescription = String(body?.error || 'Payment declined or cancelled by user.').slice(0, 400);

    if (!rzpOrderId) {
      return JSON_RESPONSE({ success: false, error: 'orderId required.' }, 400, request);
    }

    const orderRow = await env.EXAM_DB.prepare(
      `SELECT * FROM orders WHERE razorpay_order_id = ? AND user_id = ? LIMIT 1`
    )
      .bind(rzpOrderId, String(session.user.id))
      .first<any>();

    if (!orderRow || orderRow.status === 'paid') {
      return JSON_RESPONSE({ success: true, recorded: false }, 200, request);
    }

    const nowIso = new Date().toISOString();
    await env.EXAM_DB.batch([
      env.EXAM_DB.prepare(
        `INSERT INTO payments (id, order_id, razorpay_order_id, user_id, user_email, amount_inr, amount_paise, currency, method, status, error_description, signature_verified, webhook_verified, raw_payload_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', 'CHECKOUT', 'failed', ?, 0, 0, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET status = 'failed', error_description = excluded.error_description, updated_at = excluded.updated_at`
      ).bind(
        paymentId,
        orderRow.id,
        rzpOrderId,
        orderRow.user_id,
        orderRow.user_email,
        orderRow.amount_inr,
        orderRow.amount_paise,
        errorDescription,
        JSON.stringify(body || {}),
        nowIso,
        nowIso
      ),
      env.EXAM_DB.prepare(
        `UPDATE orders SET status = 'failed', updated_at = ? WHERE id = ? AND status = 'created'`
      ).bind(nowIso, orderRow.id),
    ]);

    return JSON_RESPONSE({ success: true, recorded: true }, 200, request);
  } catch (err: any) {
    return JSON_RESPONSE({ success: false, error: err?.message || 'Failed to record payment failure.' }, 500, context?.request);
  }
};
