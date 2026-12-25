import { Env, getAuthenticatedSession } from '../_auth';
import {
  computeOrderCompletionPercent,
  formatIstTimestamp,
  getUserActiveEntitlements,
} from '../_commerce';
import {
  getFounderStatsFromDb,
  getUserUpgradeEligibility,
  PRICING_CATALOG,
} from '../_pricing';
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
 * GET /api/payment/purchases
 * Returns signed-in user's purchases, receipts, entitlements, upgrade options, and refund eligibility.
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;
    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user) {
      return JSON_RESPONSE({ success: false, error: 'Authentication required.' }, 401, request);
    }
    if (!env?.EXAM_DB) {
      return JSON_RESPONSE({ success: false, error: 'D1 storage unavailable.' }, 500, request);
    }

    const userId = String(session.user.id);
    const [ordersRes, reqsRes, refundsRes, entitlements, founder, upgradeEligibility] = await Promise.all([
      env.EXAM_DB.prepare(
        `SELECT o.*, r.receipt_number, r.payment_id, r.payment_method, r.issued_at, r.issued_at_ist,
                r.status AS receipt_status, r.verification_hash, r.buyer_name
         FROM orders o
         LEFT JOIN receipts r ON r.order_id = o.id
         WHERE o.user_id = ? AND o.status IN ('paid', 'refund_pending', 'refunded')
         ORDER BY datetime(COALESCE(o.paid_at, o.created_at)) DESC`
      )
        .bind(userId)
        .all<any>(),
      env.EXAM_DB.prepare(
        `SELECT * FROM refund_requests WHERE user_id = ? ORDER BY created_at DESC`
      )
        .bind(userId)
        .all<any>(),
      env.EXAM_DB.prepare(
        `SELECT * FROM refunds WHERE user_id = ? ORDER BY created_at DESC`
      )
        .bind(userId)
        .all<any>(),
      getUserActiveEntitlements(env, session.user),
      getFounderStatsFromDb(env),
      getUserUpgradeEligibility(env, userId),
    ]);

    const reqsByOrder = new Map<string, any>();
    for (const req of reqsRes.results || []) {
      if (!reqsByOrder.has(req.order_id)) reqsByOrder.set(req.order_id, req);
    }
    const refundsByOrder = new Map<string, any>();
    for (const rf of refundsRes.results || []) {
      if (!refundsByOrder.has(rf.order_id)) refundsByOrder.set(rf.order_id, rf);
    }

    const nowMs = Date.now();
    const purchases = await Promise.all(
      (ordersRes.results || []).map(async (o: any) => {
        const paidAt = o.paid_at || o.created_at;
        const ageDays = (nowMs - new Date(paidAt).getTime()) / (1000 * 60 * 60 * 24);
        const completionPercent = await computeOrderCompletionPercent(env, userId, o);
        const existingReq = reqsByOrder.get(o.id) || null;
        const existingRefund = refundsByOrder.get(o.id) || null;

        const withinWindow = ageDays <= PRICING_CATALOG.refundWindowDays;
        const belowCompletionCap = completionPercent < PRICING_CATALOG.refundMaxCompletionPercent;
        const canRequestRefund =
          o.status === 'paid' &&
          withinWindow &&
          belowCompletionCap &&
          (!existingReq || existingReq.status === 'rejected') &&
          !existingRefund;

        let refundIneligibilityReason: string | null = null;
        if (o.status === 'refunded' || existingRefund?.status === 'processed') {
          refundIneligibilityReason = 'Refund already processed.';
        } else if (existingReq?.status === 'pending' || existingReq?.status === 'approved') {
          refundIneligibilityReason = `Refund request ${existingReq.status}.`;
        } else if (!withinWindow) {
          refundIneligibilityReason = `Outside ${PRICING_CATALOG.refundWindowDays}-day refund window.`;
        } else if (!belowCompletionCap) {
          refundIneligibilityReason = `Completion (${completionPercent}%) exceeds the <${PRICING_CATALOG.refundMaxCompletionPercent}% limit.`;
        }

        return {
          orderId: o.id,
          razorpayOrderId: o.razorpay_order_id,
          paymentId: o.payment_id,
          receiptNumber: o.receipt_number,
          productCode: o.product_code,
          itemType: o.item_type,
          itemId: o.item_id,
          selectedCourses: o.selected_courses_json ? JSON.parse(o.selected_courses_json) : [],
          itemTitle: o.item_title,
          amountInr: o.amount_inr,
          currency: o.currency,
          paymentMethod: o.payment_method || 'ONLINE',
          isFounder: Boolean(o.is_founder),
          status: o.status,
          receiptStatus: o.receipt_status || o.status,
          paidAt,
          issuedAtIst: o.issued_at_ist || formatIstTimestamp(paidAt),
          buyerName: o.buyer_name || session.user.fullName,
          buyerEmail: o.user_email,
          verificationHash: o.verification_hash,
          completionPercent,
          ageDays: Math.floor(ageDays * 10) / 10,
          canRequestRefund,
          refundIneligibilityReason,
          refundRequest: existingReq,
          refund: existingRefund,
        };
      })
    );

    return JSON_RESPONSE(
      {
        success: true,
        purchases,
        entitlements,
        founder,
        upgradeEligibility,
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE({ success: false, error: err?.message || 'Failed to load purchases.' }, 500, context?.request);
  }
};
