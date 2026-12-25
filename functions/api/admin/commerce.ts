import { Env, verifyAdminSession } from '../_auth';
import {
  computeOrderCompletionPercent,
  getIstDateKey,
  getIstMonthKey,
  hmacSha256Hex,
} from '../_commerce';
import { getFounderStatsFromDb } from '../_pricing';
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

function sanitizeCsvCell(val: any): string {
  const raw = val === null || val === undefined ? '' : String(val);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function buildCsvResponse(headers: string[], rows: any[][], filename: string, request: Request) {
  const lines = [
    headers.map(sanitizeCsvCell).join(','),
    ...rows.map((r) => r.map(sanitizeCsvCell).join(',')),
  ];
  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      ...getCorsHeaders(request),
    },
  });
}

/**
 * GET /api/admin/commerce
 * SuperAdmin Revenue, Orders, Payments, Refunds, Audit Log, Learning Analytics & CSV Export.
 * Supports ?q=email|pay_...|DF-... and ?export=orders|refunds
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'admin_commerce_get',
      maxRequests: 40,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Too many admin commerce requests.', request);
    }

    const auth = await verifyAdminSession(request, env);
    if (!auth.authorized || !auth.user) {
      return JSON_RESPONSE(
        { success: false, error: auth.error || 'Unauthorized: Admin access required.' },
        401,
        request
      );
    }

    if (!env?.EXAM_DB) {
      return JSON_RESPONSE({ success: false, error: 'D1 EXAM_DB binding missing.' }, 500, request);
    }

    const url = new URL(request.url);
    const exportType = url.searchParams.get('export');
    const q = String(url.searchParams.get('q') || '').trim().toLowerCase();

    if (exportType === 'orders') {
      const orderRows = await env.EXAM_DB.prepare(
        `SELECT o.id AS order_id, o.razorpay_order_id, o.user_email, u.full_name, o.product_code,
                o.item_title, o.selected_courses_json, o.amount_inr, o.currency, o.is_founder,
                o.status AS order_status, o.created_at, o.paid_at,
                p.id AS payment_id, p.method AS payment_method, p.status AS payment_status,
                p.signature_verified, p.webhook_verified, p.error_description,
                r.receipt_number, r.issued_at_ist
         FROM orders o
         LEFT JOIN users u ON u.id = o.user_id
         LEFT JOIN payments p ON p.order_id = o.id
         LEFT JOIN receipts r ON r.order_id = o.id
         ORDER BY o.created_at DESC
         LIMIT 2000`
      )
        .all<any>()
        .catch(() => ({ results: [] }));

      const dateKey = getIstDateKey();
      return buildCsvResponse(
        [
          'Receipt Number',
          'Order ID',
          'Razorpay Order ID',
          'Payment ID',
          'Buyer Name',
          'Buyer Email',
          'Product Code',
          'Item Title',
          'Selected Courses',
          'Amount (INR)',
          'Currency',
          'Founder Buyer',
          'Order Status',
          'Payment Status',
          'Payment Method',
          'Signature Verified',
          'Webhook Verified',
          'Issued At (IST)',
          'Created At (UTC)',
          'Error Note',
        ],
        (orderRows.results || []).map((row: any) => [
          row.receipt_number || '',
          row.order_id,
          row.razorpay_order_id || '',
          row.payment_id || '',
          row.full_name || '',
          row.user_email,
          row.product_code,
          row.item_title,
          row.selected_courses_json || '',
          row.amount_inr,
          row.currency || 'INR',
          row.is_founder ? 'Yes' : 'No',
          row.order_status,
          row.payment_status || '',
          row.payment_method || '',
          row.signature_verified ? 'Yes' : 'No',
          row.webhook_verified ? 'Yes' : 'No',
          row.issued_at_ist || '',
          row.created_at || '',
          row.error_description || '',
        ]),
        `devforge-orders-${dateKey}.csv`,
        request
      );
    }

    if (exportType === 'refunds') {
      const refundRows = await env.EXAM_DB.prepare(
        `SELECT rf.id AS refund_id, rf.razorpay_refund_id, rf.receipt_number, rf.order_id,
                rf.payment_id, rf.user_email, rf.amount_inr, rf.status, rf.reason,
                rf.processed_by_admin, rf.created_at, rf.processed_at
         FROM refunds rf
         ORDER BY rf.created_at DESC
         LIMIT 2000`
      )
        .all<any>()
        .catch(() => ({ results: [] }));

      const dateKey = getIstDateKey();
      return buildCsvResponse(
        [
          'Internal Refund ID',
          'Razorpay Refund ID',
          'Receipt Number',
          'Order ID',
          'Payment ID',
          'Buyer Email',
          'Refund Amount (INR)',
          'Status',
          'Reason',
          'Processed By Admin',
          'Created At (UTC)',
          'Processed At (UTC)',
        ],
        (refundRows.results || []).map((row: any) => [
          row.refund_id,
          row.razorpay_refund_id || '',
          row.receipt_number || '',
          row.order_id,
          row.payment_id,
          row.user_email,
          row.amount_inr,
          row.status,
          row.reason || '',
          row.processed_by_admin || '',
          row.created_at || '',
          row.processed_at || '',
        ]),
        `devforge-refunds-${dateKey}.csv`,
        request
      );
    }

    const todayIst = getIstDateKey();
    const monthIst = getIstMonthKey();

    const [
      founder,
      allPaidOrders,
      allFailedPayments,
      allRefunds,
      recentOrdersRaw,
      refundRequestsRaw,
      recentUsersRaw,
      examStatsRow,
      activeLearnersRow,
      totalLearnersRow,
      auditRows,
    ] = await Promise.all([
      getFounderStatsFromDb(env),
      env.EXAM_DB.prepare(
        `SELECT id, product_code, item_id, selected_courses_json, item_title, amount_inr, status, is_founder, paid_at, created_at
         FROM orders
         WHERE status IN ('paid', 'refund_pending', 'refunded')`
      )
        .all<any>()
        .catch(() => ({ results: [] })),
      env.EXAM_DB.prepare(`SELECT COUNT(*) AS cnt FROM payments WHERE status = 'failed'`)
        .first<{ cnt: number }>()
        .catch(() => ({ cnt: 0 })),
      env.EXAM_DB.prepare(`SELECT * FROM refunds ORDER BY created_at DESC LIMIT 200`)
        .all<any>()
        .catch(() => ({ results: [] })),
      env.EXAM_DB.prepare(
        `SELECT o.*, u.full_name,
                p.id AS payment_id, p.method AS payment_method, p.status AS payment_status,
                p.signature_verified, p.webhook_verified, p.error_description,
                r.receipt_number, r.issued_at_ist
         FROM orders o
         LEFT JOIN users u ON u.id = o.user_id
         LEFT JOIN payments p ON p.order_id = o.id
         LEFT JOIN receipts r ON r.order_id = o.id
         WHERE (? = '' OR LOWER(o.user_email) LIKE '%' || ? || '%'
            OR LOWER(COALESCE(p.id, '')) LIKE '%' || ? || '%'
            OR LOWER(COALESCE(r.receipt_number, '')) LIKE '%' || ? || '%'
            OR LOWER(o.id) LIKE '%' || ? || '%'
            OR LOWER(COALESCE(o.razorpay_order_id, '')) LIKE '%' || ? || '%')
         ORDER BY o.created_at DESC
         LIMIT 150`
      )
        .bind(q, q, q, q, q, q)
        .all<any>()
        .catch(() => ({ results: [] })),
      env.EXAM_DB.prepare(
        `SELECT rr.*, o.product_code, o.item_id, o.selected_courses_json, o.item_title, o.amount_inr, o.paid_at, o.status AS order_status,
                rf.id AS refund_id, rf.razorpay_refund_id, rf.status AS rzp_refund_status, rf.processed_at
         FROM refund_requests rr
         LEFT JOIN orders o ON o.id = rr.order_id
         LEFT JOIN refunds rf ON rf.refund_request_id = rr.id OR rf.order_id = rr.order_id
         WHERE (? = '' OR LOWER(rr.user_email) LIKE '%' || ? || '%'
            OR LOWER(rr.payment_id) LIKE '%' || ? || '%'
            OR LOWER(rr.receipt_number) LIKE '%' || ? || '%')
         ORDER BY rr.created_at DESC
         LIMIT 150`
      )
        .bind(q, q, q, q)
        .all<any>()
        .catch(() => ({ results: [] })),
      env.EXAM_DB.prepare(
        `SELECT u.id, u.email, u.full_name, u.role, u.provider, u.has_promo_access, u.created_at, u.last_login_at,
                COALESCE((SELECT SUM(x.xp_delta) FROM xp_events x WHERE x.user_id = u.id), 0) AS total_xp,
                (SELECT COUNT(*) FROM lesson_progress lp WHERE lp.user_id = u.id) AS lessons_done,
                (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id AND o.status = 'paid') AS paid_orders
         FROM users u
         WHERE (? = '' OR LOWER(u.email) LIKE '%' || ? || '%' OR LOWER(u.full_name) LIKE '%' || ? || '%')
         ORDER BY u.last_login_at DESC
         LIMIT 50`
      )
        .bind(q, q, q)
        .all<any>()
        .catch(() => ({ results: [] })),
      env.EXAM_DB.prepare(
        `SELECT COUNT(*) AS attempts, COALESCE(SUM(CASE WHEN passed = 1 THEN 1 ELSE 0 END), 0) AS passes
         FROM exam_attempts`
      )
        .first<{ attempts: number; passes: number }>()
        .catch(() => ({ attempts: 0, passes: 0 })),
      env.EXAM_DB.prepare(
        `SELECT COUNT(DISTINCT user_id) AS cnt FROM xp_events WHERE created_at >= datetime('now', '-7 days')`
      )
        .first<{ cnt: number }>()
        .catch(() => ({ cnt: 0 })),
      env.EXAM_DB.prepare(`SELECT COUNT(*) AS cnt FROM users`)
        .first<{ cnt: number }>()
        .catch(() => ({ cnt: 0 })),
      env.EXAM_DB.prepare(`SELECT * FROM admin_audit_log ORDER BY created_at DESC LIMIT 100`)
        .all<any>()
        .catch(() => ({ results: [] })),
    ]);

    let revenueTodayInr = 0;
    let revenueMonthInr = 0;
    let grossRevenueInr = 0;
    const courseCounts = new Map<string, number>();

    for (const o of allPaidOrders.results || []) {
      const amt = Number(o.amount_inr || 0);
      const refDate = o.paid_at || o.created_at;
      const dayKey = getIstDateKey(refDate);
      const monKey = getIstMonthKey(refDate);

      if (o.status !== 'refunded') {
        grossRevenueInr += amt;
        if (dayKey === todayIst) revenueTodayInr += amt;
        if (monKey === monthIst) revenueMonthInr += amt;
      }

      const courses: string[] = o.selected_courses_json
        ? JSON.parse(o.selected_courses_json)
        : o.product_code === 'single_course' || o.product_code === 'single_course_with_projects'
        ? [o.item_id]
        : [];
      for (const cid of courses) {
        if (cid && cid !== 'all') {
          courseCounts.set(cid, (courseCounts.get(cid) || 0) + 1);
        }
      }
    }

    let refundedTotalInr = 0;
    let refundsProcessed = 0;
    let refundsPending = 0;
    for (const r of allRefunds.results || []) {
      if (r.status === 'processed') {
        refundedTotalInr += Number(r.amount_inr || 0);
        refundsProcessed += 1;
      } else if (r.status === 'pending') {
        refundsPending += 1;
      }
    }

    const ordersEnriched = await Promise.all(
      (recentOrdersRaw.results || []).slice(0, 60).map(async (o: any) => {
        const completionPercent = await computeOrderCompletionPercent(env, o.user_id, o).catch(() => 0);
        return {
          ...o,
          selectedCourses: o.selected_courses_json ? JSON.parse(o.selected_courses_json) : [],
          completionPercent,
        };
      })
    );

    const pendingRequestsCount = (refundRequestsRaw.results || []).filter(
      (r: any) => r.status === 'pending' || r.status === 'approved'
    ).length;

    const topCourses = Array.from(courseCounts.entries())
      .map(([courseId, count]) => ({ courseId, purchases: count }))
      .sort((a, b) => b.purchases - a.purchases)
      .slice(0, 10);

    const examAttemptsCount = Number(examStatsRow?.attempts || 0);
    const examPassRatePercent =
      examAttemptsCount > 0 ? Math.round((Number(examStatsRow?.passes || 0) / examAttemptsCount) * 100) : 0;

    return JSON_RESPONSE(
      {
        success: true,
        metrics: {
          revenueTodayInr,
          revenueMonthInr,
          grossRevenueInr,
          refundedTotalInr,
          netRevenueInr: grossRevenueInr,
          ordersTotal: (allPaidOrders.results || []).length,
          ordersPaid: (allPaidOrders.results || []).filter((o: any) => o.status === 'paid').length,
          paymentsCaptured: (allPaidOrders.results || []).length,
          paymentsFailed: Number(allFailedPayments?.cnt || 0),
          refundRequestsPending: pendingRequestsCount,
          refundsPending,
          refundsProcessed,
          founder,
          activeLearners7d: Number(activeLearnersRow?.cnt || 0),
          totalLearners: Number(totalLearnersRow?.cnt || 0),
          examAttemptsCount,
          examPassRatePercent,
        },
        topCourses,
        orders: ordersEnriched,
        refundRequests: refundRequestsRaw.results || [],
        refunds: allRefunds.results || [],
        recentUsers: recentUsersRaw.results || [],
        auditLogs: auditRows.results || [],
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to load admin commerce metrics.' },
      500,
      context?.request
    );
  }
};
