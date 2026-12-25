import { ALL_TRACKS } from '../_serverData/data/courses';
import { ALL_PROJECTS } from '../_serverData/data/projects';
import { Env, resolveCanonicalUser, saveCanonicalUser } from './_auth';
import { doesTrackUnlockProject, PRICING_CATALOG } from './_pricing';

export function formatIstTimestamp(dateInput?: string | Date | null): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return '';
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(d) + ' IST'
  );
}

export function getIstDateKey(dateInput?: string | Date | null): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d);
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  const m = parts.find((p) => p.type === 'month')?.value || '01';
  const day = parts.find((p) => p.type === 'day')?.value || '01';
  return `${y}-${m}-${day}`;
}

export function getIstMonthKey(dateInput?: string | Date | null): string {
  return getIstDateKey(dateInput).slice(0, 7);
}

export async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const buf = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) {
    diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  }
  return diff === 0;
}

export async function dbEnsureUser(env: Env, user: any): Promise<void> {
  if (!env?.EXAM_DB || !user?.id || !user?.email) return;
  const cleanEmail = String(user.email).trim().toLowerCase();
  await env.EXAM_DB.prepare(
    `INSERT INTO users (id, email, full_name, role, provider, avatar_url, has_promo_access, promo_note, created_at, last_login_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, datetime('now')), datetime('now'))
     ON CONFLICT(id) DO UPDATE SET
       email = excluded.email,
       full_name = CASE WHEN excluded.full_name != '' THEN excluded.full_name ELSE users.full_name END,
       role = excluded.role,
       provider = excluded.provider,
       avatar_url = COALESCE(excluded.avatar_url, users.avatar_url),
       has_promo_access = excluded.has_promo_access,
       promo_note = excluded.promo_note,
       last_login_at = datetime('now')`
  )
    .bind(
      String(user.id),
      cleanEmail,
      String(user.fullName || ''),
      String(user.role || 'student'),
      String(user.provider || 'google'),
      user.avatarUrl ? String(user.avatarUrl) : null,
      user.hasPromoAccess ? 1 : 0,
      user.promoNote ? String(user.promoNote) : null,
      user.createdAt ? String(user.createdAt) : null
    )
    .run()
    .catch((err) => console.warn('dbEnsureUser warning:', err));
}

export async function appendAdminAuditLog(
  env: Env,
  entry: {
    adminEmail: string;
    action: string;
    targetUserId?: string;
    targetEmail?: string;
    referenceId?: string;
    details: string;
    metadata?: any;
  }
): Promise<void> {
  if (!env?.EXAM_DB) return;
  const id = 'aud_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);
  await env.EXAM_DB.prepare(
    `INSERT INTO admin_audit_log (id, admin_email, action, target_user_id, target_email, reference_id, details, metadata_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
  )
    .bind(
      id,
      entry.adminEmail,
      entry.action,
      entry.targetUserId || null,
      entry.targetEmail || null,
      entry.referenceId || null,
      entry.details,
      entry.metadata ? JSON.stringify(entry.metadata) : null
    )
    .run()
    .catch((err) => console.warn('Audit log insert failed:', err));
}

export async function getUserActiveEntitlements(env: Env, user: any) {
  const userId = String(user?.id || '');
  let hasAllAccess = Boolean(user?.hasPromoAccess);
  let hasAllProjects = Boolean(user?.hasPromoAccess);
  const ownedCoursesSet = new Set<string>();
  const ownedProjectsSet = new Set<string>();
  let hasUnusedRetake = Boolean(
    user?.activeRetakePass && !user.activeRetakePass.used
  );

  if (env?.EXAM_DB && userId) {
    const res = await env.EXAM_DB.prepare(
      `SELECT scope_type, scope_id, status, expires_at
       FROM entitlements
       WHERE user_id = ? AND status = 'active'`
    )
      .bind(userId)
      .all<{ scope_type: string; scope_id: string; status: string; expires_at: string | null }>()
      .catch(() => ({ results: [] }));

    for (const row of res.results || []) {
      if (row.expires_at && new Date(row.expires_at).getTime() < Date.now()) {
        continue;
      }
      if (row.scope_type === 'all_access' || row.scope_type === 'promo') {
        hasAllAccess = true;
        hasAllProjects = true;
      } else if (row.scope_type === 'projects_bundle') {
        hasAllProjects = true;
      } else if (row.scope_type === 'course') {
        ownedCoursesSet.add(row.scope_id);
      } else if (row.scope_type === 'project') {
        ownedProjectsSet.add(row.scope_id);
      } else if (row.scope_type === 'retake') {
        hasUnusedRetake = true;
      }
    }
  }

  return {
    hasAllAccess,
    hasAllProjects,
    ownedCourses: Array.from(ownedCoursesSet),
    ownedProjects: Array.from(ownedProjectsSet),
    hasUnusedRetake,
  };
}

export async function syncUserEntitlementsToKv(
  env: Env,
  user: any,
  sessionToken?: string | null
): Promise<any> {
  if (!user || !user.id) return user;

  const ents = await getUserActiveEntitlements(env, user);

  const courses = new Set<string>();
  if (ents.hasAllAccess) courses.add('all');
  for (const c of ents.ownedCourses) courses.add(c);

  const projects = new Set<string>();
  if (ents.hasAllProjects || ents.hasAllAccess) projects.add('all');
  for (const p of ents.ownedProjects) projects.add(p);

  // Sync receipts list from D1 receipts
  let mappedReceipts = Array.isArray(user.paymentReceipts) ? user.paymentReceipts : [];
  if (env?.EXAM_DB) {
    const recRows = await env.EXAM_DB.prepare(
      `SELECT r.*, o.razorpay_order_id
       FROM receipts r
       LEFT JOIN orders o ON r.order_id = o.id
       WHERE r.user_id = ?
       ORDER BY r.issued_at DESC`
    )
      .bind(String(user.id))
      .all<any>()
      .catch(() => ({ results: [] }));

    if (recRows.results) {
      mappedReceipts = recRows.results.map((r: any) => ({
        receiptNumber: r.receipt_number,
        paymentId: r.payment_id,
        orderId: r.razorpay_order_id || r.order_id,
        internalOrderId: r.order_id,
        userId: r.user_id,
        userEmail: r.user_email,
        userName: r.buyer_name,
        productCode: r.product_code,
        itemType: r.product_code,
        itemId: r.product_code,
        itemTitle: r.item_title,
        selectedCourses: r.selected_courses_json ? JSON.parse(r.selected_courses_json) : [],
        amountInr: r.amount_inr,
        currency: 'INR' as const,
        paymentMethod: r.payment_method || 'ONLINE',
        timestamp: r.issued_at,
        issuedAtIst: r.issued_at_ist,
        status: r.status || 'paid',
        verificationHash: r.verification_hash,
        issuer: 'DevForge Learning Studio',
      }));
    }
  }

  let nextRetake = user.activeRetakePass || null;
  if (!ents.hasUnusedRetake && nextRetake && !nextRetake.used) {
    nextRetake = null;
  }

  const updated = {
    ...user,
    purchasedCourses: Array.from(courses),
    purchasedProjects: Array.from(projects),
    paymentReceipts: mappedReceipts,
    activeRetakePass: nextRetake,
  };

  if (env?.DEVFORGE_KV) {
    await saveCanonicalUser(env, updated, sessionToken);
  }
  return updated;
}

async function atomicNextReceiptNumber(env: Env, year: number): Promise<{ seq: number; receiptNumber: string }> {
  if (!env?.EXAM_DB) {
    const fallback = Math.floor(1 + Math.random() * 999999);
    return { seq: fallback, receiptNumber: `DF-${year}-${String(fallback).padStart(6, '0')}` };
  }
  const counterKey = `receipt_seq_${year}`;
  const row = await env.EXAM_DB.prepare(
    `INSERT INTO counters (name, val) VALUES (?, 1)
     ON CONFLICT(name) DO UPDATE SET val = val + 1
     RETURNING val`
  )
    .bind(counterKey)
    .first<{ val: number }>();

  const seq = Number(row?.val || 1);
  return {
    seq,
    receiptNumber: `DF-${year}-${String(seq).padStart(6, '0')}`,
  };
}

export async function fulfillVerifiedPayment(
  env: Env,
  params: {
    razorpayOrderId: string;
    paymentId: string;
    signatureVerified: boolean;
    webhookVerified: boolean;
    rzpPaymentData: any;
    sessionToken?: string | null;
  }
): Promise<{ ok: true; receipt: any; user: any; alreadyFulfilled: boolean } | { ok: false; error: string; status?: number }> {
  if (!env?.EXAM_DB || !env?.DEVFORGE_KV) {
    return { ok: false, status: 500, error: 'Database bindings unavailable.' };
  }

  const order = await env.EXAM_DB.prepare(
    `SELECT * FROM orders WHERE razorpay_order_id = ? OR id = ? LIMIT 1`
  )
    .bind(params.razorpayOrderId, params.razorpayOrderId)
    .first<any>();

  if (!order) {
    return { ok: false, status: 404, error: 'Order record not found on server.' };
  }

  const paidPaise = Number(params.rzpPaymentData?.amount || 0);
  if (paidPaise < Number(order.amount_paise)) {
    return {
      ok: false,
      status: 400,
      error: `Underpayment detected: paid ₹${paidPaise / 100}, expected ₹${order.amount_inr}.`,
    };
  }
  if (String(params.rzpPaymentData?.currency || '').toUpperCase() !== 'INR') {
    return { ok: false, status: 400, error: 'Currency mismatch (expected INR).' };
  }

  // Idempotency check: if already fulfilled by webhook/client retry, update flags cleanly and return existing receipt
  const existingPayment = await env.EXAM_DB.prepare(
    `SELECT * FROM payments WHERE id = ?`
  )
    .bind(params.paymentId)
    .first<any>();

  if (existingPayment && existingPayment.status === 'captured' && order.status === 'paid') {
    await env.EXAM_DB.prepare(
      `UPDATE payments
       SET signature_verified = MAX(signature_verified, ?),
           webhook_verified = MAX(webhook_verified, ?),
           updated_at = datetime('now')
       WHERE id = ?`
    )
      .bind(params.signatureVerified ? 1 : 0, params.webhookVerified ? 1 : 0, params.paymentId)
      .run()
      .catch(() => {});

    const existingReceipt = await env.EXAM_DB.prepare(
      `SELECT * FROM receipts WHERE payment_id = ? OR order_id = ? LIMIT 1`
    )
      .bind(params.paymentId, order.id)
      .first<any>();

    const canonicalUser = await resolveCanonicalUser(env, { userId: order.user_id, email: order.user_email });
    const syncedUser = canonicalUser ? await syncUserEntitlementsToKv(env, canonicalUser, params.sessionToken) : null;

    return {
      ok: true,
      alreadyFulfilled: true,
      user: syncedUser,
      receipt: existingReceipt
        ? {
            receiptNumber: existingReceipt.receipt_number,
            paymentId: existingReceipt.payment_id,
            orderId: order.razorpay_order_id,
            internalOrderId: order.id,
            userId: existingReceipt.user_id,
            userEmail: existingReceipt.user_email,
            userName: existingReceipt.buyer_name,
            productCode: existingReceipt.product_code,
            itemType: existingReceipt.product_code,
            itemId: order.item_id,
            itemTitle: existingReceipt.item_title,
            selectedCourses: existingReceipt.selected_courses_json ? JSON.parse(existingReceipt.selected_courses_json) : [],
            amountInr: existingReceipt.amount_inr,
            currency: 'INR',
            paymentMethod: existingReceipt.payment_method,
            timestamp: existingReceipt.issued_at,
            issuedAtIst: existingReceipt.issued_at_ist,
            status: existingReceipt.status,
            verificationHash: existingReceipt.verification_hash,
            issuer: 'DevForge Learning Studio',
          }
        : null,
    };
  }

  // Re-verify founder spot safety right before granting founder status (strict <= 100 cap)
  let effectiveIsFounder = Number(order.is_founder || 0) === 1;
  if (effectiveIsFounder && (order.product_code === 'all_access_founder' || order.product_code === 'all_access')) {
    const cntRow = await env.EXAM_DB.prepare(
      `SELECT COUNT(DISTINCT user_id) AS cnt FROM orders WHERE is_founder = 1 AND status = 'paid' AND user_id != ?`
    )
      .bind(order.user_id)
      .first<{ cnt: number }>();
    if (Number(cntRow?.cnt || 0) >= PRICING_CATALOG.founderCap && Number(order.amount_inr) === PRICING_CATALOG.allAccessFounderInr) {
      effectiveIsFounder = true; // order was created while founder spot was reserved/eligible
    }
  }

  const nowIso = new Date().toISOString();
  const istStr = formatIstTimestamp(nowIso);
  const year = new Date().getFullYear();
  const { seq, receiptNumber } = await atomicNextReceiptNumber(env, year);

  const buyerRecord = await resolveCanonicalUser(env, { userId: order.user_id, email: order.user_email });
  const buyerName = String(
    buyerRecord?.fullName ||
      params.rzpPaymentData?.notes?.buyerName ||
      String(order.user_email || 'Learner').split('@')[0]
  );

  const verificationSecret = env.RAZORPAY_KEY_SECRET || env.CERT_SIGNING_SECRET || 'devforge_secret';
  const sealHex = (
    await hmacSha256Hex(
      verificationSecret,
      `${receiptNumber}|${params.paymentId}|${order.id}|${order.user_email}|${order.amount_inr}|${nowIso}`
    )
  ).slice(0, 24);
  const verificationHash = `df_rcp_${sealHex}`;
  const method = params.rzpPaymentData?.method
    ? String(params.rzpPaymentData.method).toUpperCase()
    : 'ONLINE';
  const selectedCourses: string[] = order.selected_courses_json
    ? JSON.parse(order.selected_courses_json)
    : [];

  // Record payment + update order + generate receipt
  const stmts = [
    env.EXAM_DB.prepare(
      `INSERT INTO payments (id, order_id, razorpay_order_id, user_id, user_email, amount_inr, amount_paise, currency, method, status, signature_verified, webhook_verified, raw_payload_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', ?, 'captured', ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         status = 'captured',
         method = excluded.method,
         signature_verified = MAX(payments.signature_verified, excluded.signature_verified),
         webhook_verified = MAX(payments.webhook_verified, excluded.webhook_verified),
         updated_at = excluded.updated_at`
    ).bind(
      params.paymentId,
      order.id,
      order.razorpay_order_id,
      order.user_id,
      order.user_email,
      paidPaise / 100,
      paidPaise,
      method,
      params.signatureVerified ? 1 : 0,
      params.webhookVerified ? 1 : 0,
      JSON.stringify(params.rzpPaymentData || {}),
      nowIso,
      nowIso
    ),
    env.EXAM_DB.prepare(
      `UPDATE orders SET status = 'paid', paid_at = COALESCE(paid_at, ?), updated_at = ? WHERE id = ?`
    ).bind(nowIso, nowIso, order.id),
    env.EXAM_DB.prepare(
      `INSERT INTO receipts (receipt_number, seq_num, year, payment_id, order_id, user_id, user_email, buyer_name, product_code, item_title, selected_courses_json, amount_inr, currency, payment_method, status, verification_hash, issued_at_ist, issued_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'INR', ?, 'paid', ?, ?, ?)`
    ).bind(
      receiptNumber,
      seq,
      year,
      params.paymentId,
      order.id,
      order.user_id,
      order.user_email,
      buyerName,
      order.product_code,
      order.item_title,
      order.selected_courses_json || JSON.stringify(selectedCourses),
      paidPaise / 100,
      method,
      verificationHash,
      istStr,
      nowIso
    ),
  ];

  // Grant exact entitlements in D1
  const pCode = order.product_code;
  const grantId = () => 'ent_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);

  if (
    pCode === 'all_access' ||
    pCode === 'all_access_founder' ||
    pCode === 'upgrade_single_to_all' ||
    pCode === 'upgrade_two_to_all'
  ) {
    stmts.push(
      env.EXAM_DB.prepare(
        `INSERT INTO entitlements (id, user_id, scope_type, scope_id, source_order_id, source_payment_id, includes_projects, includes_exam_attempt, status, created_at, updated_at)
         VALUES (?, ?, 'all_access', 'all', ?, ?, 1, 1, 'active', ?, ?)`
      ).bind(grantId(), order.user_id, order.id, params.paymentId, nowIso, nowIso)
    );
  } else if (pCode === 'single_course' || pCode === 'single_course_with_projects' || pCode === 'two_courses') {
    const courseIds = selectedCourses.length > 0 ? selectedCourses : [order.item_id];
    for (const cid of courseIds) {
      stmts.push(
        env.EXAM_DB.prepare(
          `INSERT INTO entitlements (id, user_id, scope_type, scope_id, source_order_id, source_payment_id, includes_projects, includes_exam_attempt, status, created_at, updated_at)
           VALUES (?, ?, 'course', ?, ?, ?, 1, 1, 'active', ?, ?)`
        ).bind(grantId(), order.user_id, cid, order.id, params.paymentId, nowIso, nowIso)
      );
    }
    if (pCode === 'single_course_with_projects') {
      stmts.push(
        env.EXAM_DB.prepare(
          `INSERT INTO entitlements (id, user_id, scope_type, scope_id, source_order_id, source_payment_id, includes_projects, includes_exam_attempt, status, created_at, updated_at)
           VALUES (?, ?, 'projects_bundle', 'all', ?, ?, 1, 0, 'active', ?, ?)`
        ).bind(grantId(), order.user_id, order.id, params.paymentId, nowIso, nowIso)
      );
    }
  } else if (pCode === 'projects_bundle') {
    stmts.push(
      env.EXAM_DB.prepare(
        `INSERT INTO entitlements (id, user_id, scope_type, scope_id, source_order_id, source_payment_id, includes_projects, includes_exam_attempt, status, created_at, updated_at)
         VALUES (?, ?, 'projects_bundle', 'all', ?, ?, 1, 0, 'active', ?, ?)`
      ).bind(grantId(), order.user_id, order.id, params.paymentId, nowIso, nowIso)
    );
  } else if (pCode.startsWith('single_project')) {
    stmts.push(
      env.EXAM_DB.prepare(
        `INSERT INTO entitlements (id, user_id, scope_type, scope_id, source_order_id, source_payment_id, includes_projects, includes_exam_attempt, status, created_at, updated_at)
         VALUES (?, ?, 'project', ?, ?, ?, 1, 0, 'active', ?, ?)`
      ).bind(grantId(), order.user_id, order.item_id, order.id, params.paymentId, nowIso, nowIso)
    );
  } else if (pCode === 'exam_retake') {
    const exp = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
    stmts.push(
      env.EXAM_DB.prepare(
        `INSERT INTO entitlements (id, user_id, scope_type, scope_id, source_order_id, source_payment_id, includes_projects, includes_exam_attempt, status, expires_at, created_at, updated_at)
         VALUES (?, ?, 'retake', 'retake', ?, ?, 0, 1, 'active', ?, ?, ?)`
      ).bind(grantId(), order.user_id, order.id, params.paymentId, exp, nowIso, nowIso)
    );
  }

  await env.EXAM_DB.batch(stmts);

  // Also persist activeRetakePass on canonical user if retake
  let targetUser = buyerRecord || {
    id: order.user_id,
    email: order.user_email,
    fullName: buyerName,
    role: 'student',
    purchasedCourses: [],
    purchasedProjects: [],
    earnedCertificateIds: [],
  };
  if (pCode === 'exam_retake') {
    targetUser.activeRetakePass = {
      purchasedAt: nowIso,
      expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
      paymentId: params.paymentId,
      used: false,
    };
  }

  const syncedUser = await syncUserEntitlementsToKv(env, targetUser, params.sessionToken);

  const receipt = {
    receiptNumber,
    paymentId: params.paymentId,
    orderId: order.razorpay_order_id,
    internalOrderId: order.id,
    userId: order.user_id,
    userEmail: order.user_email,
    userName: buyerName,
    productCode: order.product_code,
    itemType: order.product_code,
    itemId: order.item_id,
    itemTitle: order.item_title,
    selectedCourses,
    amountInr: paidPaise / 100,
    currency: 'INR' as const,
    paymentMethod: method,
    timestamp: nowIso,
    issuedAtIst: istStr,
    status: 'paid' as const,
    verificationHash,
    issuer: 'DevForge Learning Studio',
  };

  return { ok: true, receipt, user: syncedUser, alreadyFulfilled: false };
}

export async function computeOrderCompletionPercent(
  env: Env,
  userId: string,
  order: any
): Promise<number> {
  if (!env?.EXAM_DB || !userId || !order) return 0;

  const [lessonRows, projectRows, progressKv] = await Promise.all([
    env.EXAM_DB.prepare(`SELECT lesson_id FROM lesson_progress WHERE user_id = ?`)
      .bind(userId)
      .all<{ lesson_id: string }>()
      .catch(() => ({ results: [] })),
    env.EXAM_DB.prepare(`SELECT milestone_id FROM project_progress WHERE user_id = ?`)
      .bind(userId)
      .all<{ milestone_id: string }>()
      .catch(() => ({ results: [] })),
    env.DEVFORGE_KV?.get(`progress:${userId}`, { type: 'json' }).catch(() => null),
  ]);

  const completedLessons = new Set<string>([
    ...(lessonRows.results || []).map((r) => r.lesson_id),
    ...(Array.isArray(progressKv?.completedLessonIds) ? progressKv.completedLessonIds : []),
  ]);
  const completedMilestones = new Set<string>([
    ...(projectRows.results || []).map((r) => r.milestone_id),
    ...(Array.isArray(progressKv?.completedMilestoneIds) ? progressKv.completedMilestoneIds : []),
  ]);

  const pCode = String(order.product_code || '');
  const selectedCourses: string[] = order.selected_courses_json
    ? JSON.parse(order.selected_courses_json)
    : [];

  if (pCode === 'exam_retake') {
    const usedRow = await env.EXAM_DB.prepare(
      `SELECT COUNT(*) AS cnt FROM entitlements WHERE source_order_id = ? AND status = 'consumed'`
    )
      .bind(order.id)
      .first<{ cnt: number }>()
      .catch(() => null);
    return Number(usedRow?.cnt || 0) > 0 ? 100 : 0;
  }

  if (pCode.startsWith('single_project')) {
    const proj = ALL_PROJECTS.find((p) => p.id === order.item_id || p.slug === order.item_id);
    if (!proj || !proj.milestones.length) return 0;
    const done = proj.milestones.filter((m) => completedMilestones.has(m.id)).length;
    return Math.round((done / proj.milestones.length) * 1000) / 10;
  }

  if (pCode === 'projects_bundle') {
    const allM = ALL_PROJECTS.flatMap((p) => p.milestones.map((m) => m.id));
    if (!allM.length) return 0;
    const done = allM.filter((id) => completedMilestones.has(id)).length;
    return Math.round((done / allM.length) * 1000) / 10;
  }

  if (pCode === 'single_course' || pCode === 'single_course_with_projects' || pCode === 'two_courses') {
    const courseIds = selectedCourses.length > 0 ? selectedCourses : [order.item_id];
    const matchingTracks = ALL_TRACKS.filter((t) => courseIds.includes(t.id));
    const lessonIds = matchingTracks.flatMap((t) => t.lessons.map((l) => l.id));
    const matchingProjMilestones =
      pCode === 'single_course_with_projects'
        ? ALL_PROJECTS.flatMap((p) => p.milestones.map((m) => m.id))
        : ALL_PROJECTS.filter((p) => doesTrackUnlockProject(courseIds, p)).flatMap((p) =>
            p.milestones.map((m) => m.id)
          );
    const total = lessonIds.length + matchingProjMilestones.length;
    if (!total) return 0;
    const done =
      lessonIds.filter((id) => completedLessons.has(id)).length +
      matchingProjMilestones.filter((id) => completedMilestones.has(id)).length;
    return Math.round((done / total) * 1000) / 10;
  }

  // All-Access / Upgrade
  const totalLessons = ALL_TRACKS.reduce((sum, t) => sum + t.lessons.length, 0);
  const totalMilestones = ALL_PROJECTS.reduce((sum, p) => sum + p.milestones.length, 0);
  const total = totalLessons + totalMilestones;
  if (!total) return 0;
  const done = completedLessons.size + completedMilestones.size;
  return Math.round((done / total) * 1000) / 10;
}

/**
 * Executed ONLY after Razorpay refund is confirmed processed.
 * Revokes entitlements tied to the order, releases founder spot (via order status='refunded'),
 * updates receipt/refund status, syncs KV, and writes an audit log.
 */
export async function finalizeRefundRevocation(
  env: Env,
  params: {
    refundId: string;
    razorpayRefundId?: string | null;
    orderId: string;
    paymentId: string;
    refundRequestId?: string | null;
    adminEmail?: string;
    rawPayload?: any;
  }
) {
  if (!env?.EXAM_DB) return;
  const nowIso = new Date().toISOString();
  const order = await env.EXAM_DB.prepare(`SELECT * FROM orders WHERE id = ? LIMIT 1`)
    .bind(params.orderId)
    .first<any>();
  if (!order) return;

  const alreadyFinalized = order.status === 'refunded';
  const stmts = [
    env.EXAM_DB.prepare(
      `UPDATE refunds
       SET status = 'processed',
           razorpay_refund_id = COALESCE(?, razorpay_refund_id),
           raw_payload_json = COALESCE(?, raw_payload_json),
           processed_at = COALESCE(processed_at, ?)
       WHERE id = ? OR razorpay_refund_id = ?`
    ).bind(
      params.razorpayRefundId || null,
      params.rawPayload ? JSON.stringify(params.rawPayload) : null,
      nowIso,
      params.refundId,
      params.razorpayRefundId || ''
    ),
    env.EXAM_DB.prepare(
      `UPDATE orders SET status = 'refunded', updated_at = ? WHERE id = ?`
    ).bind(nowIso, order.id),
    env.EXAM_DB.prepare(
      `UPDATE payments SET status = 'refunded', updated_at = ? WHERE id = ?`
    ).bind(nowIso, params.paymentId),
    env.EXAM_DB.prepare(
      `UPDATE receipts SET status = 'refunded' WHERE order_id = ? OR payment_id = ?`
    ).bind(order.id, params.paymentId),
    env.EXAM_DB.prepare(
      `UPDATE entitlements SET status = 'refunded', updated_at = ? WHERE source_order_id = ?`
    ).bind(nowIso, order.id),
  ];

  if (params.refundRequestId) {
    stmts.push(
      env.EXAM_DB.prepare(
        `UPDATE refund_requests SET status = 'processed', updated_at = ? WHERE id = ?`
      ).bind(nowIso, params.refundRequestId)
    );
  } else {
    stmts.push(
      env.EXAM_DB.prepare(
        `UPDATE refund_requests SET status = 'processed', updated_at = ? WHERE order_id = ? AND status IN ('pending', 'approved')`
      ).bind(nowIso, order.id)
    );
  }

  await env.EXAM_DB.batch(stmts);

  if (!alreadyFinalized) {
    await appendAdminAuditLog(env, {
      adminEmail: params.adminEmail || 'system:razorpay_webhook',
      action: 'refund_processed_revoked',
      targetUserId: order.user_id,
      targetEmail: order.user_email,
      referenceId: params.razorpayRefundId || params.refundId,
      details: `Refund processed for order ${order.id} (${order.item_title}, ₹${order.amount_inr}). Entitlement revoked & founder status updated.`,
      metadata: { orderId: order.id, paymentId: params.paymentId, isFounder: Boolean(order.is_founder) },
    });
  }

  const canonical = await resolveCanonicalUser(env, { userId: order.user_id, email: order.user_email });
  if (canonical) {
    await syncUserEntitlementsToKv(env, canonical);
  }
}

let LESSON_TRACK_MAP: Map<string, string> | null = null;
let MILESTONE_PROJECT_MAP: Map<string, string> | null = null;

function getLessonTrackMap(): Map<string, string> {
  if (!LESSON_TRACK_MAP) {
    LESSON_TRACK_MAP = new Map<string, string>();
    for (const track of ALL_TRACKS) {
      for (const lesson of track.lessons || []) {
        LESSON_TRACK_MAP.set(lesson.id, track.id);
      }
    }
  }
  return LESSON_TRACK_MAP;
}

function getMilestoneProjectMap(): Map<string, string> {
  if (!MILESTONE_PROJECT_MAP) {
    MILESTONE_PROJECT_MAP = new Map<string, string>();
    for (const proj of ALL_PROJECTS) {
      for (const m of proj.milestones || []) {
        MILESTONE_PROJECT_MAP.set(m.id, proj.id);
      }
    }
  }
  return MILESTONE_PROJECT_MAP;
}

export async function syncProgressDeltaToD1(
  env: Env,
  user: any,
  prev: any,
  merged: any
): Promise<void> {
  if (!env?.EXAM_DB || !user?.id) return;
  const userId = String(user.id);
  const trackMap = getLessonTrackMap();
  const projectMap = getMilestoneProjectMap();

  const prevLessons = new Set<string>(Array.isArray(prev?.completedLessonIds) ? prev.completedLessonIds : []);
  const prevMilestones = new Set<string>(Array.isArray(prev?.completedMilestoneIds) ? prev.completedMilestoneIds : []);
  const prevProjects = new Set<string>(Array.isArray(prev?.completedProjectIds) ? prev.completedProjectIds : []);
  const prevBugs = new Set<string>(Array.isArray(prev?.completedBugIds) ? prev.completedBugIds : []);
  const prevSprints = new Set<string>(Array.isArray(prev?.completedDailySprintDates) ? prev.completedDailySprintDates : []);
  const prevSysDesign = new Set<string>(Array.isArray(prev?.completedSystemDesignLevelIds) ? prev.completedSystemDesignLevelIds : []);

  const stmts: any[] = [];
  const lessonVersions = merged?.completedLessonVersions && typeof merged.completedLessonVersions === 'object' ? merged.completedLessonVersions : {};

  for (const lessonId of Array.isArray(merged?.completedLessonIds) ? merged.completedLessonIds : []) {
    if (prevLessons.has(lessonId)) continue;
    const trackId = trackMap.get(lessonId) || String(lessonId).split('-')[0] || 'general';
    const ver = Number(lessonVersions[lessonId] || 1);
    stmts.push(
      env.EXAM_DB.prepare(
        `INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id, track_id, completed_at, content_version, xp_awarded)
         VALUES (?, ?, ?, datetime('now'), ?, 20)`
      ).bind(userId, String(lessonId), trackId, ver)
    );
    stmts.push(
      env.EXAM_DB.prepare(
        `INSERT OR IGNORE INTO xp_events (id, user_id, event_type, ref_id, xp_delta)
         VALUES (?, ?, 'lesson', ?, 20)`
      ).bind('xpe_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12), userId, String(lessonId))
    );
  }

  for (const milestoneId of Array.isArray(merged?.completedMilestoneIds) ? merged.completedMilestoneIds : []) {
    if (prevMilestones.has(milestoneId)) continue;
    const projectId = projectMap.get(milestoneId) || String(milestoneId).split('-m')[0] || 'project';
    stmts.push(
      env.EXAM_DB.prepare(
        `INSERT OR IGNORE INTO project_progress (user_id, project_id, milestone_id, completed_at, xp_awarded)
         VALUES (?, ?, ?, datetime('now'), 50)`
      ).bind(userId, projectId, String(milestoneId))
    );
    stmts.push(
      env.EXAM_DB.prepare(
        `INSERT OR IGNORE INTO xp_events (id, user_id, event_type, ref_id, xp_delta)
         VALUES (?, ?, 'milestone', ?, 50)`
      ).bind('xpe_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12), userId, String(milestoneId))
    );
  }

  const addXpEvent = (eventType: string, refId: string, xpDelta: number) => {
    stmts.push(
      env.EXAM_DB!.prepare(
        `INSERT OR IGNORE INTO xp_events (id, user_id, event_type, ref_id, xp_delta)
         VALUES (?, ?, ?, ?, ?)`
      ).bind('xpe_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12), userId, eventType, refId, xpDelta)
    );
  };

  for (const pid of Array.isArray(merged?.completedProjectIds) ? merged.completedProjectIds : []) {
    if (!prevProjects.has(pid)) addXpEvent('project_complete', String(pid), 100);
  }
  for (const bid of Array.isArray(merged?.completedBugIds) ? merged.completedBugIds : []) {
    if (!prevBugs.has(bid)) addXpEvent('bughunter', String(bid), 50);
  }
  for (const dt of Array.isArray(merged?.completedDailySprintDates) ? merged.completedDailySprintDates : []) {
    if (!prevSprints.has(dt)) addXpEvent('daily_sprint', String(dt), 75);
  }
  for (const sd of Array.isArray(merged?.completedSystemDesignLevelIds) ? merged.completedSystemDesignLevelIds : []) {
    if (!prevSysDesign.has(sd)) addXpEvent('system_design', String(sd), 75);
  }

  if (stmts.length > 0) {
    // Execute in chunks of 40 statements to respect D1 batch limits safely
    for (let i = 0; i < stmts.length; i += 40) {
      await env.EXAM_DB.batch(stmts.slice(i, i + 40)).catch((err) => console.warn('D1 progress batch warn:', err));
    }
  }
}
