import { Env, getAuthenticatedSession } from '../_auth';
import { formatIstTimestamp } from '../_commerce';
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
 * GET /api/payment/receipt?id=pay_... or ?number=DF-2026-000001
 * Returns authenticated user's receipt (or SuperAdmin lookup) directly from D1.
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
        { success: false, error: 'Authentication required to view receipts.' },
        401,
        request
      );
    }

    const url = new URL(request.url);
    const rawId = (url.searchParams.get('id') || url.searchParams.get('number') || '').trim();
    if (!rawId || !/^[A-Za-z0-9_-]{3,64}$/.test(rawId)) {
      return JSON_RESPONSE({ success: false, error: 'Valid receipt or payment identifier required.' }, 400, request);
    }

    if (!env?.EXAM_DB) {
      return JSON_RESPONSE({ success: false, error: 'D1 storage unavailable.' }, 500, request);
    }

    const row = await env.EXAM_DB.prepare(
      `SELECT r.*, o.razorpay_order_id, o.is_founder
       FROM receipts r
       LEFT JOIN orders o ON r.order_id = o.id
       WHERE r.receipt_number = ? OR r.payment_id = ? OR r.order_id = ? OR o.razorpay_order_id = ?
       LIMIT 1`
    )
      .bind(rawId.toUpperCase(), rawId, rawId, rawId)
      .first<any>();

    if (!row) {
      return JSON_RESPONSE({ success: false, error: `Receipt "${rawId}" not found.` }, 404, request);
    }

    const callerId = String(session.user.id || '');
    const callerEmail = String(session.user.email || '').trim().toLowerCase();
    const isOwner =
      String(row.user_id) === callerId ||
      String(row.user_email || '').trim().toLowerCase() === callerEmail;

    if (!session.isSuperAdmin && !isOwner) {
      return JSON_RESPONSE({ success: false, error: 'Access denied.' }, 403, request);
    }

    return JSON_RESPONSE(
      {
        success: true,
        receipt: {
          receiptNumber: row.receipt_number,
          paymentId: row.payment_id,
          orderId: row.razorpay_order_id || row.order_id,
          internalOrderId: row.order_id,
          userId: row.user_id,
          userEmail: row.user_email,
          userName: row.buyer_name,
          productCode: row.product_code,
          itemType: row.product_code,
          itemId: row.product_code,
          itemTitle: row.item_title,
          selectedCourses: row.selected_courses_json ? JSON.parse(row.selected_courses_json) : [],
          amountInr: row.amount_inr,
          currency: 'INR',
          paymentMethod: row.payment_method || 'ONLINE',
          timestamp: row.issued_at,
          issuedAtIst: row.issued_at_ist || formatIstTimestamp(row.issued_at),
          status: row.status,
          isFounder: Boolean(row.is_founder),
          verificationHash: row.verification_hash,
          issuer: 'DevForge Learning Studio',
          supportEmail: 'support.privatetoolbox@gmail.com',
          taxNotice: 'Payment Receipt (Not a GST Tax Invoice)',
        },
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE({ success: false, error: err?.message || 'Receipt lookup failure' }, 500, context?.request);
  }
};
