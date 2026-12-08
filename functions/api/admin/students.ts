import { Env, resolveCanonicalUser, verifyAdminSession } from '../_auth';
import { CERT_AUDIT_KV_KEY, loadUserCertificatesFromKv, normalizeCertificateType } from '../_certUtils';
import { EXAM_TRACK_IDS, loadServerExamStatus } from '../_examBank';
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
 * GET /api/admin/students?query=<email|userId|credentialId>
 * GET /api/admin/students?audit=1
 * SuperAdmin-only lookup returning verified KV evidence: user entitlements,
 * payment receipts, synced lesson/project/bug progress, Python/SQL exam records,
 * and existing certificates.
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'admin_students_get',
      maxRequests: 40,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded.', request);
    }

    const auth = await verifyAdminSession(request, env);
    if (!auth.authorized) {
      return JSON_RESPONSE(
        { success: false, error: auth.error || 'Unauthorized: SuperAdmin required.' },
        401,
        request
      );
    }

    if (!env?.DEVFORGE_KV) {
      return JSON_RESPONSE({ success: false, error: 'DEVFORGE_KV unavailable.' }, 500, request);
    }

    const url = new URL(request.url);
    const auditOnly = url.searchParams.get('audit');
    const allAuditLogs = (await env.DEVFORGE_KV.get(CERT_AUDIT_KV_KEY, { type: 'json' }).catch(() => [])) || [];

    if (auditOnly === '1' || auditOnly === 'true') {
      return JSON_RESPONSE(
        { success: true, auditLogs: Array.isArray(allAuditLogs) ? allAuditLogs : [] },
        200,
        request
      );
    }

    const rawQuery = (url.searchParams.get('query') || url.searchParams.get('email') || '').trim();
    if (!rawQuery) {
      return JSON_RESPONSE(
        { success: false, error: 'Provide a student email, userId, or DF-... credential ID.' },
        400,
        request
      );
    }

    let lookupUserId: string | undefined;
    let lookupEmail: string | undefined;

    if (rawQuery.toUpperCase().startsWith('DF-') || rawQuery.toLowerCase().startsWith('cert_')) {
      let cert = await env.DEVFORGE_KV.get(`certificate:${rawQuery.toUpperCase()}`, { type: 'json' }).catch(() => null);
      if (!cert) {
        cert = await env.DEVFORGE_KV.get(`certificate:${rawQuery}`, { type: 'json' }).catch(() => null);
      }
      if (!cert) {
        return JSON_RESPONSE(
          { success: false, error: `No certificate found matching "${rawQuery}".` },
          404,
          request
        );
      }
      lookupUserId = cert.userId;
    } else if (rawQuery.includes('@')) {
      lookupEmail = rawQuery.toLowerCase();
    } else {
      lookupUserId = rawQuery;
    }

    const student = await resolveCanonicalUser(env, {
      userId: lookupUserId,
      email: lookupEmail,
    });

    if (!student) {
      return JSON_RESPONSE(
        { success: false, error: `No student account found in Cloudflare KV for "${rawQuery}".` },
        404,
        request
      );
    }

    const [progress, examEntries, certificates, promoList] = await Promise.all([
      env.DEVFORGE_KV.get(`progress:${student.id}`, { type: 'json' }).catch(() => null),
      Promise.all(
        EXAM_TRACK_IDS.map(async (tid) => [
          tid,
          await loadServerExamStatus(env, student, tid).catch(() => null),
        ] as const)
      ),
      loadUserCertificatesFromKv(env, student),
      env.DEVFORGE_KV.get('devforge_promo_access_v1', { type: 'json' }).catch(() => []),
    ]);
    const exams = Object.fromEntries(examEntries);

    const cleanEmail = String(student.email || '').toLowerCase().trim();
    const isPromoListed =
      Array.isArray(promoList) &&
      promoList.some((p: any) => p && String(p.email || p).toLowerCase().trim() === cleanEmail);

    const matchingAudit = Array.isArray(allAuditLogs)
      ? allAuditLogs.filter(
          (a: any) =>
            a &&
            (a.targetUserId === student.id ||
              String(a.targetEmail || '').toLowerCase() === cleanEmail)
        )
      : [];

    return JSON_RESPONSE(
      {
        success: true,
        student: {
          id: student.id,
          email: student.email,
          fullName: student.fullName,
          provider: student.provider,
          role: student.role,
          createdAt: student.createdAt,
          purchasedCourses: Array.isArray(student.purchasedCourses) ? student.purchasedCourses : [],
          purchasedProjects: Array.isArray(student.purchasedProjects) ? student.purchasedProjects : [],
          hasPromoAccess: Boolean(student.hasPromoAccess || isPromoListed),
          promoNote: student.promoNote,
          paymentReceipts: Array.isArray(student.paymentReceipts) ? student.paymentReceipts : [],
          earnedCertificateIds: Array.isArray(student.earnedCertificateIds) ? student.earnedCertificateIds : [],
        },
        progress: progress || null,
        exams,
        certificates: certificates.map((c) => ({
          ...c,
          certificateType: normalizeCertificateType(c.certificateType),
        })),
        auditLogs: matchingAudit,
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Student lookup failed.' },
      500,
      context?.request
    );
  }
};
