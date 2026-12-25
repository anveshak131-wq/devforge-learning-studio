import { Env, verifyAdminSession } from '../_auth';
import {
  appendAdminAuditLog,
  computeOrderCompletionPercent,
  finalizeRefundRevocation,
} from '../_commerce';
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
 * POST /api/admin/refunds
 * Protected SuperAdmin refund workflow:
 * - manual_request: record support-email refund request with server-computed completion %
 * - approve_refund: initiate full/partial Razorpay refund to original payment method;
 *                   revoke entitlement ONLY once Razorpay refund status === 'processed'
 * - sync_refund: check Razorpay refund status and finalize revocation if processed
 * - reject_refund: reject pending request with reason
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'admin_refunds_post',
      maxRequests: 30,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Too many admin refund actions.', request);
    }

    const auth = await verifyAdminSession(request, env);
    if (!auth.authorized || !auth.user?.email) {
      return JSON_RESPONSE(
        { success: false, error: auth.error || 'Unauthorized: SuperAdmin required.' },
        401,
        request
      );
    }

    if (!env?.EXAM_DB) {
      return JSON_RESPONSE({ success: false, error: 'EXAM_DB binding missing.' }, 500, request);
    }

    const body = (await request.json().catch(() => null)) as any;
    const action = String(body?.action || '').trim();
    const adminEmail = String(auth.user.email).toLowerCase().trim();

    if (action === 'manual_request') {
      const lookup = String(body?.receiptNumber || body?.orderId || body?.paymentId || '').trim();
      const reason = String(body?.reason || '').trim();
      if (!lookup || reason.length < 4) {
        return JSON_RESPONSE(
          { success: false, error: 'Provide receiptNumber/orderId/paymentId and a refund reason.' },
          400,
          request
        );
      }

      const row = await env.EXAM_DB.prepare(
        `SELECT o.*, p.id AS payment_id, r.receipt_number
         FROM orders o
         LEFT JOIN payments p ON p.order_id = o.id AND p.status IN ('captured', 'refunded')
         LEFT JOIN receipts r ON r.order_id = o.id
         WHERE UPPER(COALESCE(r.receipt_number, '')) = UPPER(?)
            OR o.id = ?
            OR o.razorpay_order_id = ?
            OR p.id = ?
         LIMIT 1`
      )
        .bind(lookup, lookup, lookup, lookup)
        .first<any>();

      if (!row || !row.payment_id) {
        return JSON_RESPONSE({ success: false, error: 'Matching paid order not found.' }, 404, request);
      }

      const paidMs = new Date(row.paid_at || row.created_at).getTime();
      const within7Days = Date.now() - paidMs <= 7 * 24 * 60 * 60 * 1000;
      const completionPercent = await computeOrderCompletionPercent(env, row.user_id, row);
      const eligible = within7Days && completionPercent < 20;

      const reqId = 'rreq_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      await env.EXAM_DB.prepare(
        `INSERT INTO refund_requests (
           id, order_id, payment_id, receipt_number, user_id, user_email,
           reason, completion_percent, eligible, source, status, admin_email, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'support_email', 'pending', ?, datetime('now'), datetime('now'))`
      )
        .bind(
          reqId,
          row.id,
          row.payment_id,
          row.receipt_number || '',
          row.user_id,
          row.user_email,
          reason,
          completionPercent,
          eligible ? 1 : 0,
          adminEmail
        )
        .run();

      await appendAdminAuditLog(env, {
        adminEmail,
        action: 'refund_request_manual',
        targetUserId: row.user_id,
        targetEmail: row.user_email,
        referenceId: reqId,
        details: `Manual support-email refund request recorded for ${row.receipt_number || row.id} (${completionPercent}% done, eligible=${eligible}).`,
        metadata: { orderId: row.id, paymentId: row.payment_id, reason },
      });

      return JSON_RESPONSE({ success: true, refundRequestId: reqId, completionPercent, eligible }, 200, request);
    }

    if (action === 'reject_refund') {
      const refundRequestId = String(body?.refundRequestId || '').trim();
      const adminNote = String(body?.adminNote || '').trim();
      if (!refundRequestId || !adminNote) {
        return JSON_RESPONSE({ success: false, error: 'refundRequestId and adminNote are required.' }, 400, request);
      }

      const reqRow = await env.EXAM_DB.prepare(`SELECT * FROM refund_requests WHERE id = ? LIMIT 1`)
        .bind(refundRequestId)
        .first<any>();
      if (!reqRow) {
        return JSON_RESPONSE({ success: false, error: 'Refund request not found.' }, 404, request);
      }

      await env.EXAM_DB.prepare(
        `UPDATE refund_requests
         SET status = 'rejected', admin_email = ?, admin_note = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
        .bind(adminEmail, adminNote, refundRequestId)
        .run();

      await appendAdminAuditLog(env, {
        adminEmail,
        action: 'refund_rejected',
        targetUserId: reqRow.user_id,
        targetEmail: reqRow.user_email,
        referenceId: refundRequestId,
        details: `Rejected refund request ${refundRequestId} (${reqRow.receipt_number}): ${adminNote}`,
      });

      return JSON_RESPONSE({ success: true, message: 'Refund request rejected.' }, 200, request);
    }

    if (action === 'approve_refund') {
      const keyId = env?.RAZORPAY_KEY_ID ? String(env.RAZORPAY_KEY_ID).trim() : '';
      const keySecret = env?.RAZORPAY_KEY_SECRET ? String(env.RAZORPAY_KEY_SECRET).trim() : '';
      if (!keyId || !keySecret) {
        return JSON_RESPONSE(
          { success: false, error: 'Razorpay credentials are missing from Cloudflare environment variables.' },
          500,
          request
        );
      }

      const refundRequestId = body?.refundRequestId ? String(body.refundRequestId).trim() : null;
      let orderId = body?.orderId ? String(body.orderId).trim() : '';
      let requestedPaymentId = body?.paymentId ? String(body.paymentId).trim() : '';
      const adminNote = String(body?.adminNote || 'Approved by DevForge Admin').trim().slice(0, 240);

      let reqRow: any = null;
      if (refundRequestId) {
        reqRow = await env.EXAM_DB.prepare(`SELECT * FROM refund_requests WHERE id = ? LIMIT 1`)
          .bind(refundRequestId)
          .first<any>();
        if (!reqRow) {
          return JSON_RESPONSE({ success: false, error: 'Refund request not found.' }, 404, request);
        }
        orderId = reqRow.order_id;
        requestedPaymentId = reqRow.payment_id || requestedPaymentId;
      }

      const order = await env.EXAM_DB.prepare(`SELECT * FROM orders WHERE id = ? LIMIT 1`)
        .bind(orderId)
        .first<any>();
      if (!order) {
        return JSON_RESPONSE({ success: false, error: 'Order not found.' }, 404, request);
      }

      // Strictly look up the authoritative Razorpay captured payment record from D1
      const capturedPayment = await env.EXAM_DB.prepare(
        `SELECT id, amount_paise, currency, status FROM payments
         WHERE order_id = ? AND status IN ('captured', 'refunded')
         ORDER BY created_at DESC LIMIT 1`
      )
        .bind(order.id)
        .first<{ id: string; amount_paise: number; currency: string; status: string }>();

      const paymentId = String(capturedPayment?.id || requestedPaymentId || '').trim();
      if (!paymentId || !/^pay_[A-Za-z0-9]+$/.test(paymentId)) {
        return JSON_RESPONSE(
          {
            success: false,
            error: `Valid captured Razorpay payment_id (pay_...) not found for order ${order.id}.`,
          },
          400,
          request
        );
      }

      // D1 idempotency: if a processed or pending refund already exists for this order/payment, never create a duplicate
      const existingRefund = await env.EXAM_DB.prepare(
        `SELECT * FROM refunds
         WHERE (order_id = ? OR payment_id = ?) AND status IN ('processed', 'pending')
         ORDER BY created_at DESC LIMIT 1`
      )
        .bind(order.id, paymentId)
        .first<any>();

      if (existingRefund) {
        if (existingRefund.status === 'processed') {
          if (order.status !== 'refunded') {
            await finalizeRefundRevocation(env, {
              refundId: existingRefund.id,
              razorpayRefundId: existingRefund.razorpay_refund_id,
              orderId: order.id,
              paymentId,
              refundRequestId: refundRequestId || existingRefund.refund_request_id,
              adminEmail,
            });
          }
          return JSON_RESPONSE(
            {
              success: true,
              idempotent: true,
              refundId: existingRefund.id,
              razorpayRefundId: existingRefund.razorpay_refund_id,
              refundStatus: 'processed',
              entitlementRevoked: true,
              message: `Refund ${existingRefund.razorpay_refund_id} was already processed (no duplicate created).`,
            },
            200,
            request
          );
        }

        // Sync pending refund status from Razorpay instead of initiating another refund
        const authHeaderSync = 'Basic ' + btoa(`${keyId}:${keySecret}`);
        const syncRes = await fetch(
          `https://api.razorpay.com/v1/refunds/${encodeURIComponent(existingRefund.razorpay_refund_id)}`,
          {
            headers: {
              Authorization: authHeaderSync,
              'User-Agent': 'DevForge-Refund-Processor/1.0',
            },
          }
        );
        const syncData: any = await syncRes.json().catch(() => null);
        const latestStatus = String(syncData?.status || 'pending').toLowerCase();
        if (syncRes.ok && latestStatus === 'processed') {
          await finalizeRefundRevocation(env, {
            refundId: existingRefund.id,
            razorpayRefundId: existingRefund.razorpay_refund_id,
            orderId: order.id,
            paymentId,
            refundRequestId: refundRequestId || existingRefund.refund_request_id,
            adminEmail,
            rawPayload: syncData,
          });
        }
        return JSON_RESPONSE(
          {
            success: true,
            idempotent: true,
            refundId: existingRefund.id,
            razorpayRefundId: existingRefund.razorpay_refund_id,
            refundStatus: latestStatus,
            entitlementRevoked: latestStatus === 'processed',
            message: `Existing refund ${existingRefund.razorpay_refund_id} synced (${latestStatus}); no duplicate refund created.`,
          },
          200,
          request
        );
      }

      if (order.status === 'refunded') {
        return JSON_RESPONSE({ success: false, error: 'Order is already marked refunded.' }, 400, request);
      }

      const refundPaise = Math.trunc(Number(capturedPayment?.amount_paise || order.amount_paise || 0));
      if (!Number.isInteger(refundPaise) || refundPaise <= 0) {
        return JSON_RESPONSE(
          { success: false, error: `Invalid refund amount in paise (${refundPaise}) for order ${order.id}.` },
          400,
          request
        );
      }

      const receipt = await env.EXAM_DB.prepare(`SELECT receipt_number FROM receipts WHERE order_id = ? LIMIT 1`)
        .bind(order.id)
        .first<{ receipt_number: string }>()
        .catch(() => null);

      // Deterministic idempotency key (>= 10 chars, [A-Za-z0-9_-]) and deterministic body so retries match 1:1
      const failedCountRow = await env.EXAM_DB.prepare(
        `SELECT COUNT(*) AS cnt FROM refunds WHERE order_id = ? AND status = 'failed'`
      )
        .bind(order.id)
        .first<{ cnt: number }>()
        .catch(() => ({ cnt: 0 }));
      const retrySuffix = Number(failedCountRow?.cnt || 0) > 0 ? `-r${Number(failedCountRow?.cnt || 0)}` : '';
      const rawIdemSource = `df-refund-${refundRequestId || order.id}${retrySuffix}`;
      const idempotencyKey = rawIdemSource.replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 64);

      const receiptRef = String(receipt?.receipt_number || refundRequestId || order.id)
        .replace(/[^A-Za-z0-9_-]/g, '-')
        .slice(0, 40);

      const notes: Record<string, string> = {
        order_id: String(order.id).slice(0, 250),
        receipt_number: String(receipt?.receipt_number || order.id).slice(0, 250),
        refund_request_id: String(refundRequestId || 'direct').slice(0, 250),
        buyer_email: String(order.user_email || '').slice(0, 250),
      };

      const razorpayPayload = {
        amount: refundPaise,
        speed: 'normal' as const,
        receipt: receiptRef,
        notes,
      };

      const authHeader = 'Basic ' + btoa(`${keyId}:${keySecret}`);
      const rzpRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/refund`, {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/json',
          'User-Agent': 'DevForge-Refund-Processor/1.0',
          'X-Refund-Idempotency': idempotencyKey,
        },
        body: JSON.stringify(razorpayPayload),
      });

      const rzpRawText = await rzpRes.text();
      let rzpData: any = null;
      try {
        rzpData = JSON.parse(rzpRawText);
      } catch {
        rzpData = null;
      }

      if (!rzpRes.ok || !rzpData?.id) {
        const errObj = rzpData?.error && typeof rzpData.error === 'object' ? rzpData.error : {};
        const errorDetails = {
          httpStatus: rzpRes.status,
          code: errObj.code || null,
          description: errObj.description || rzpRawText.slice(0, 300) || 'Razorpay refund API call failed.',
          field: errObj.field || null,
          source: errObj.source || null,
          step: errObj.step || null,
          reason: errObj.reason || null,
          metadata: errObj.metadata || null,
        };

        console.error('Razorpay refund API rejected', {
          paymentId,
          orderId: order.id,
          refundRequestId,
          idempotencyKey,
          requestBody: razorpayPayload,
          errorDetails,
        });

        // Record sanitized failure in admin audit log; keep refund_request pending and entitlement active
        await appendAdminAuditLog(env, {
          adminEmail,
          action: 'refund_api_error',
          targetUserId: order.user_id,
          targetEmail: order.user_email,
          referenceId: paymentId,
          details: `Razorpay refund rejected (${errorDetails.httpStatus} ${errorDetails.code || 'ERROR'}): ${errorDetails.description}${errorDetails.field ? ` [field: ${errorDetails.field}]` : ''}${errorDetails.reason ? ` [reason: ${errorDetails.reason}]` : ''}`,
          metadata: {
            orderId: order.id,
            paymentId,
            refundRequestId,
            idempotencyKey,
            requestPayload: razorpayPayload,
            razorpayError: errorDetails,
          },
        });

        const formattedMsg = [
          errorDetails.code ? `[${errorDetails.code}]` : `[HTTP ${errorDetails.httpStatus}]`,
          errorDetails.description,
          errorDetails.field ? `field=${errorDetails.field}` : null,
          errorDetails.reason ? `reason=${errorDetails.reason}` : null,
          errorDetails.source ? `source=${errorDetails.source}` : null,
          errorDetails.step ? `step=${errorDetails.step}` : null,
        ]
          .filter(Boolean)
          .join(' • ');

        return JSON_RESPONSE(
          {
            success: false,
            error: formattedMsg,
            razorpayError: errorDetails,
          },
          rzpRes.status >= 400 && rzpRes.status < 500 ? 400 : 502,
          request
        );
      }

      const refundId = 'rf_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      const rzpStatus = String(rzpData.status || 'pending').toLowerCase();
      const nowIso = new Date().toISOString();

      await env.EXAM_DB.batch([
        env.EXAM_DB.prepare(
          `INSERT INTO refunds (
             id, razorpay_refund_id, refund_request_id, order_id, payment_id,
             receipt_number, user_id, user_email, amount_inr, amount_paise,
             status, reason, processed_by_admin, raw_payload_json, created_at, processed_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(razorpay_refund_id) DO UPDATE SET
             refund_request_id = COALESCE(excluded.refund_request_id, refunds.refund_request_id),
             processed_by_admin = excluded.processed_by_admin,
             raw_payload_json = excluded.raw_payload_json`
        ).bind(
          refundId,
          rzpData.id,
          refundRequestId,
          order.id,
          paymentId,
          receipt?.receipt_number || null,
          order.user_id,
          order.user_email,
          order.amount_inr,
          refundPaise,
          rzpStatus,
          adminNote,
          adminEmail,
          JSON.stringify(rzpData),
          nowIso,
          rzpStatus === 'processed' ? nowIso : null
        ),
        env.EXAM_DB.prepare(
          `UPDATE orders SET status = 'refund_pending', updated_at = ? WHERE id = ? AND status != 'refunded'`
        ).bind(nowIso, order.id),
        env.EXAM_DB.prepare(
          `UPDATE receipts SET status = 'refund_pending' WHERE order_id = ? AND status != 'refunded'`
        ).bind(order.id),
      ]);

      if (refundRequestId) {
        await env.EXAM_DB.prepare(
          `UPDATE refund_requests SET status = 'approved', admin_email = ?, admin_note = ?, updated_at = ? WHERE id = ?`
        )
          .bind(adminEmail, adminNote, nowIso, refundRequestId)
          .run();
      }

      await appendAdminAuditLog(env, {
        adminEmail,
        action: 'refund_initiated',
        targetUserId: order.user_id,
        targetEmail: order.user_email,
        referenceId: rzpData.id,
        details: `Initiated Razorpay refund ${rzpData.id} (${rzpStatus}) for ${receipt?.receipt_number || order.id}, ₹${order.amount_inr}.`,
        metadata: { refundId, orderId: order.id, paymentId, rzpStatus, idempotencyKey },
      });

      // Entitlement is removed ONLY when Razorpay refund is confirmed 'processed'
      if (rzpStatus === 'processed') {
        await finalizeRefundRevocation(env, {
          refundId,
          razorpayRefundId: rzpData.id,
          orderId: order.id,
          paymentId,
          refundRequestId,
          adminEmail,
          rawPayload: rzpData,
        });
      }

      return JSON_RESPONSE(
        {
          success: true,
          refundId,
          razorpayRefundId: rzpData.id,
          refundStatus: rzpStatus,
          entitlementRevoked: rzpStatus === 'processed',
          message:
            rzpStatus === 'processed'
              ? 'Refund processed by Razorpay. Entitlement revoked and founder spot released.'
              : 'Refund submitted to Razorpay (pending). Entitlement will be revoked automatically once Razorpay confirms processed status.',
        },
        200,
        request
      );
    }

    if (action === 'sync_refund') {
      const keyId = env?.RAZORPAY_KEY_ID ? String(env.RAZORPAY_KEY_ID).trim() : '';
      const keySecret = env?.RAZORPAY_KEY_SECRET ? String(env.RAZORPAY_KEY_SECRET).trim() : '';
      if (!keyId || !keySecret) {
        return JSON_RESPONSE({ success: false, error: 'Razorpay credentials missing.' }, 500, request);
      }
      const razorpayRefundId = String(body?.razorpayRefundId || '').trim();
      if (!razorpayRefundId) {
        return JSON_RESPONSE({ success: false, error: 'razorpayRefundId is required.' }, 400, request);
      }

      const refundRow = await env.EXAM_DB.prepare(
        `SELECT * FROM refunds WHERE razorpay_refund_id = ? OR id = ? LIMIT 1`
      )
        .bind(razorpayRefundId, razorpayRefundId)
        .first<any>();
      if (!refundRow) {
        return JSON_RESPONSE({ success: false, error: 'Refund record not found.' }, 404, request);
      }

      const authHeader = 'Basic ' + btoa(`${keyId}:${keySecret}`);
      const rzpRes = await fetch(
        `https://api.razorpay.com/v1/refunds/${encodeURIComponent(refundRow.razorpay_refund_id)}`,
        {
          headers: {
            Authorization: authHeader,
            'User-Agent': 'DevForge-Refund-Processor/1.0',
          },
        }
      );
      const rzpData: any = await rzpRes.json().catch(() => null);
      if (!rzpRes.ok || !rzpData?.status) {
        return JSON_RESPONSE({ success: false, error: 'Could not fetch refund status from Razorpay.' }, 502, request);
      }

      const status = String(rzpData.status).toLowerCase();
      if (status === 'processed' && refundRow.status !== 'processed') {
        await finalizeRefundRevocation(env, {
          refundId: refundRow.id,
          razorpayRefundId: refundRow.razorpay_refund_id,
          orderId: refundRow.order_id,
          paymentId: refundRow.payment_id,
          refundRequestId: refundRow.refund_request_id,
          adminEmail,
          rawPayload: rzpData,
        });
      } else if (status === 'failed') {
        await env.EXAM_DB.batch([
          env.EXAM_DB.prepare(`UPDATE refunds SET status = 'failed', raw_payload_json = ? WHERE id = ?`).bind(
            JSON.stringify(rzpData),
            refundRow.id
          ),
          env.EXAM_DB.prepare(`UPDATE orders SET status = 'paid' WHERE id = ? AND status = 'refund_pending'`).bind(
            refundRow.order_id
          ),
          env.EXAM_DB.prepare(`UPDATE receipts SET status = 'paid' WHERE order_id = ? AND status = 'refund_pending'`).bind(
            refundRow.order_id
          ),
          ...(refundRow.refund_request_id
            ? [
                env.EXAM_DB.prepare(
                  `UPDATE refund_requests SET status = 'pending', updated_at = datetime('now') WHERE id = ? AND status = 'approved'`
                ).bind(refundRow.refund_request_id),
              ]
            : []),
        ]);
      }

      return JSON_RESPONSE(
        {
          success: true,
          refundStatus: status,
          entitlementRevoked: status === 'processed',
        },
        200,
        request
      );
    }

    return JSON_RESPONSE({ success: false, error: `Unknown admin refund action: ${action}` }, 400, request);
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Admin refund action failed.' },
      500,
      context?.request
    );
  }
};
