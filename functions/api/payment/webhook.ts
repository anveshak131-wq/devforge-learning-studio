import { Env } from '../_auth';
import {
  finalizeRefundRevocation,
  fulfillVerifiedPayment,
  hmacSha256Hex,
  timingSafeEqualHex,
} from '../_commerce';
import { getCorsHeaders } from '../_rateLimiter';

const JSON_RESPONSE = (data: any, status = 200, request?: Request) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...getCorsHeaders(request),
    },
  });

/**
 * POST /api/payment/webhook
 * Idempotent Razorpay Webhook endpoint verifying X-Razorpay-Signature against RAZORPAY_WEBHOOK_SECRET.
 * Retries never double-unlock, double-issue receipts, or double-count founder spots.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const webhookSecret = env?.RAZORPAY_WEBHOOK_SECRET
      ? String(env.RAZORPAY_WEBHOOK_SECRET).trim()
      : '';
    if (!webhookSecret) {
      return JSON_RESPONSE(
        { success: false, error: 'Webhook secret not configured (RAZORPAY_WEBHOOK_SECRET).' },
        500,
        request
      );
    }

    const sig = (request.headers.get('X-Razorpay-Signature') || '').trim();
    if (!sig) {
      return JSON_RESPONSE({ success: false, error: 'Missing X-Razorpay-Signature header.' }, 401, request);
    }

    const rawBody = await request.text();
    const expectedSig = await hmacSha256Hex(webhookSecret, rawBody);
    if (!timingSafeEqualHex(expectedSig, sig)) {
      return JSON_RESPONSE({ success: false, error: 'Invalid webhook signature.' }, 401, request);
    }

    if (!env?.EXAM_DB) {
      return JSON_RESPONSE({ success: false, error: 'D1 storage unavailable.' }, 500, request);
    }

    const event: any = JSON.parse(rawBody || '{}');
    const eventType = String(event?.event || '');
    const nowIso = new Date().toISOString();

    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const paymentEntity = event?.payload?.payment?.entity;
      const orderEntity = event?.payload?.order?.entity;
      const paymentId = String(paymentEntity?.id || '');
      const rzpOrderId = String(paymentEntity?.order_id || orderEntity?.id || '');

      if (!paymentId || !rzpOrderId) {
        return JSON_RESPONSE({ success: true, ignored: true, reason: 'Missing order/payment id' }, 200, request);
      }

      const res = await fulfillVerifiedPayment(env, {
        razorpayOrderId: rzpOrderId,
        paymentId,
        signatureVerified: false,
        webhookVerified: true,
        rzpPaymentData: paymentEntity,
      });

      return JSON_RESPONSE(
        {
          success: res.ok,
          event: eventType,
          alreadyFulfilled: res.ok ? res.alreadyFulfilled : false,
          receiptNumber: res.ok ? res.receipt?.receiptNumber : null,
          error: res.ok ? undefined : res.error,
        },
        res.ok ? 200 : res.status || 400,
        request
      );
    }

    if (eventType === 'payment.failed') {
      const p = event?.payload?.payment?.entity;
      const paymentId = String(p?.id || `fail_${crypto.randomUUID().slice(0, 10)}`);
      const rzpOrderId = String(p?.order_id || '');
      const orderRow = rzpOrderId
        ? await env.EXAM_DB.prepare(`SELECT * FROM orders WHERE razorpay_order_id = ? LIMIT 1`)
            .bind(rzpOrderId)
            .first<any>()
        : null;

      await env.EXAM_DB.prepare(
        `INSERT INTO payments (id, order_id, razorpay_order_id, user_id, user_email, amount_inr, amount_paise, currency, method, status, error_description, signature_verified, webhook_verified, raw_payload_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', ?, 'failed', ?, 0, 1, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET status = 'failed', error_description = excluded.error_description, webhook_verified = 1, updated_at = excluded.updated_at`
      )
        .bind(
          paymentId,
          orderRow?.id || rzpOrderId || 'unknown',
          rzpOrderId,
          orderRow?.user_id || String(p?.notes?.userId || ''),
          orderRow?.user_email || String(p?.email || '').toLowerCase(),
          Number(p?.amount || orderRow?.amount_paise || 0) / 100,
          Number(p?.amount || orderRow?.amount_paise || 0),
          p?.method ? String(p.method).toUpperCase() : 'ONLINE',
          String(p?.error_description || p?.error_reason || 'Payment failed'),
          rawBody,
          nowIso,
          nowIso
        )
        .run();

      if (orderRow && orderRow.status === 'created') {
        await env.EXAM_DB.prepare(
          `UPDATE orders SET status = 'failed', updated_at = ? WHERE id = ? AND status = 'created'`
        )
          .bind(nowIso, orderRow.id)
          .run();
      }

      return JSON_RESPONSE({ success: true, event: eventType, recordedFailure: true }, 200, request);
    }

    if (eventType === 'refund.created' || eventType === 'refund.processed' || eventType === 'refund.failed') {
      const r = event?.payload?.refund?.entity;
      const rzpRefundId = String(r?.id || '');
      const paymentId = String(r?.payment_id || '');
      if (!rzpRefundId || !paymentId) {
        return JSON_RESPONSE({ success: true, ignored: true }, 200, request);
      }

      let existingRefund = await env.EXAM_DB.prepare(
        `SELECT * FROM refunds WHERE razorpay_refund_id = ? LIMIT 1`
      )
        .bind(rzpRefundId)
        .first<any>();
      if (!existingRefund) {
        existingRefund = await env.EXAM_DB.prepare(
          `SELECT * FROM refunds WHERE payment_id = ? AND status != 'failed' ORDER BY created_at DESC LIMIT 1`
        )
          .bind(paymentId)
          .first<any>();
      }

      const orderRow = existingRefund
        ? await env.EXAM_DB.prepare(`SELECT * FROM orders WHERE id = ? LIMIT 1`)
            .bind(existingRefund.order_id)
            .first<any>()
        : await env.EXAM_DB.prepare(
            `SELECT o.* FROM orders o JOIN payments p ON p.order_id = o.id WHERE p.id = ? LIMIT 1`
          )
            .bind(paymentId)
            .first<any>();

      if (eventType === 'refund.failed') {
        if (existingRefund && existingRefund.status !== 'processed') {
          await env.EXAM_DB.batch([
            env.EXAM_DB.prepare(`UPDATE refunds SET status = 'failed', raw_payload_json = ? WHERE id = ?`).bind(
              rawBody,
              existingRefund.id
            ),
            env.EXAM_DB.prepare(`UPDATE orders SET status = 'paid', updated_at = ? WHERE id = ? AND status = 'refund_pending'`).bind(
              nowIso,
              existingRefund.order_id
            ),
            env.EXAM_DB.prepare(`UPDATE receipts SET status = 'paid' WHERE order_id = ? AND status = 'refund_pending'`).bind(
              existingRefund.order_id
            ),
            ...(existingRefund.refund_request_id
              ? [
                  env.EXAM_DB.prepare(
                    `UPDATE refund_requests SET status = 'pending', updated_at = ? WHERE id = ? AND status = 'approved'`
                  ).bind(nowIso, existingRefund.refund_request_id),
                ]
              : []),
          ]);
        }
        return JSON_RESPONSE({ success: true, event: eventType }, 200, request);
      }

      if (eventType === 'refund.created') {
        if (!existingRefund && orderRow) {
          const id = 'rfnd_loc_' + crypto.randomUUID().replace(/-/g, '').slice(0, 10);
          await env.EXAM_DB.prepare(
            `INSERT INTO refunds (id, razorpay_refund_id, order_id, payment_id, user_id, user_email, amount_inr, amount_paise, status, reason, processed_by_admin, raw_payload_json, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'Razorpay Refund Created', 'razorpay:webhook', ?, ?)
             ON CONFLICT(razorpay_refund_id) DO NOTHING`
          )
            .bind(
              id,
              rzpRefundId,
              orderRow.id,
              paymentId,
              orderRow.user_id,
              orderRow.user_email,
              Number(r.amount || orderRow.amount_paise) / 100,
              Number(r.amount || orderRow.amount_paise),
              rawBody,
              nowIso
            )
            .run();
        }
        return JSON_RESPONSE({ success: true, event: eventType }, 200, request);
      }

      // eventType === 'refund.processed' -> Now remove entitlement & free founder spot!
      if (orderRow) {
        let refundRowId = existingRefund?.id;
        if (!refundRowId) {
          refundRowId = 'rfnd_loc_' + crypto.randomUUID().replace(/-/g, '').slice(0, 10);
          await env.EXAM_DB.prepare(
            `INSERT INTO refunds (id, razorpay_refund_id, order_id, payment_id, user_id, user_email, amount_inr, amount_paise, status, reason, processed_by_admin, raw_payload_json, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'Razorpay Refund Processed', 'razorpay:webhook', ?, ?)`
          )
            .bind(
              refundRowId,
              rzpRefundId,
              orderRow.id,
              paymentId,
              orderRow.user_id,
              orderRow.user_email,
              Number(r.amount || orderRow.amount_paise) / 100,
              Number(r.amount || orderRow.amount_paise),
              rawBody,
              nowIso
            )
            .run();
        }
        await finalizeRefundRevocation(env, {
          refundId: refundRowId,
          razorpayRefundId: rzpRefundId,
          orderId: orderRow.id,
          paymentId,
          refundRequestId: existingRefund?.refund_request_id || null,
          adminEmail: existingRefund?.processed_by_admin || 'razorpay:webhook',
          rawPayload: event,
        });
      }

      return JSON_RESPONSE({ success: true, event: eventType, revoked: Boolean(orderRow) }, 200, request);
    }

    return JSON_RESPONSE({ success: true, ignored: true, event: eventType }, 200, request);
  } catch (err: any) {
    return JSON_RESPONSE({ success: false, error: err?.message || 'Webhook error' }, 500, context?.request);
  }
};
