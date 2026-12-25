import { Env, resolveCanonicalUser, verifyAdminSession } from '../_auth';
import { appendAdminAuditLog } from '../_commerce';
import {
  appendCertAuditLog,
  issueSignedCertificateToUser,
  normalizeCertificateType,
} from '../_certUtils';
import { isValidExamTrack, loadServerExamStatus } from '../_examBank';
import { checkRateLimit, createRateLimitResponse, getCorsHeaders } from '../_rateLimiter';

const TOTAL_BUG_CHALLENGES = 6;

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
 * POST /api/admin/certificates
 * SuperAdmin certificate verification, issuance, re-issuance, and revocation.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'admin_certs_post',
      maxRequests: 25,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded.', request);
    }

    const auth = await verifyAdminSession(request, env);
    if (!auth.authorized || !auth.user?.email) {
      return JSON_RESPONSE(
        { success: false, error: auth.error || 'Unauthorized: SuperAdmin required.' },
        401,
        request
      );
    }

    if (!env?.DEVFORGE_KV) {
      return JSON_RESPONSE({ success: false, error: 'DEVFORGE_KV unavailable.' }, 500, request);
    }

    const body = (await request.json().catch(() => null)) as any;
    if (!body) {
      return JSON_RESPONSE({ success: false, error: 'Invalid JSON payload.' }, 400, request);
    }

    const adminEmail = String(auth.user.email).toLowerCase().trim();

    if (body.action === 'revoke') {
      const credentialId = String(body.credentialId || '').trim().toUpperCase();
      const revokeReason = String(body.revokeReason || '').trim();
      if (!credentialId || !revokeReason) {
        return JSON_RESPONSE(
          { success: false, error: 'credentialId and a non-empty revokeReason are required.' },
          400,
          request
        );
      }

      const cert = await env.DEVFORGE_KV.get(`certificate:${credentialId}`, { type: 'json' }).catch(() => null);
      if (!cert) {
        return JSON_RESPONSE(
          { success: false, error: `Certificate "${credentialId}" not found in KV.` },
          404,
          request
        );
      }

      const revokedCert = {
        ...cert,
        revoked: true,
        revokedAt: new Date().toISOString(),
        revokedReason: revokeReason,
        revokedByAdmin: adminEmail,
      };

      const writes: Promise<void>[] = [
        env.DEVFORGE_KV.put(`certificate:${credentialId}`, JSON.stringify(revokedCert)),
      ];
      if (cert.id) {
        writes.push(env.DEVFORGE_KV.put(`certificate:${cert.id}`, JSON.stringify(revokedCert)));
      }
      if (env.EXAM_DB) {
        writes.push(
          env.EXAM_DB.prepare(
            `UPDATE certificates SET revoked = 1, revoked_reason = ?, revoked_by = ?, revoked_at = ? WHERE credential_id = ?`
          )
            .bind(revokeReason, adminEmail, revokedCert.revokedAt, credentialId)
            .run()
            .then(() => undefined)
            .catch(() => undefined)
        );
      }
      await Promise.all(writes);

      await Promise.all([
        appendCertAuditLog(env, {
          action: 'revoke',
          adminEmail,
          targetUserId: cert.userId,
          targetEmail: body.targetEmail || undefined,
          credentialId,
          certificateType: normalizeCertificateType(cert.certificateType),
          trackId: cert.trackId,
          reason: revokeReason,
        }),
        appendAdminAuditLog(env, {
          adminEmail,
          action: 'certificate_revoked',
          targetUserId: cert.userId,
          targetEmail: body.targetEmail || undefined,
          referenceId: credentialId,
          details: `Revoked certificate ${credentialId}: ${revokeReason}`,
        }),
      ]);

      return JSON_RESPONSE(
        {
          success: true,
          certificate: revokedCert,
          message: `Credential ${credentialId} has been revoked.`,
        },
        200,
        request
      );
    }

    if (body.action === 'issue') {
      const targetUserId = body.targetUserId ? String(body.targetUserId).trim() : undefined;
      const targetEmail = body.targetEmail ? String(body.targetEmail).trim().toLowerCase() : undefined;
      const certificateType = normalizeCertificateType(body.certificateType);
      const trackId = String(body.trackId || '').toLowerCase().trim();
      const trackTitle = String(body.trackTitle || '').trim();
      const language = String(body.language || trackId || 'python').trim();
      const skillsVerified = Array.isArray(body.skillsVerified) ? body.skillsVerified : [];
      const overrideReason = String(body.overrideReason || '').trim();
      const revokePrevious = Boolean(body.revokePrevious);
      const customRecipientName = body.recipientName ? String(body.recipientName).trim() : undefined;

      if ((!targetUserId && !targetEmail) || !trackId || !trackTitle) {
        return JSON_RESPONSE(
          { success: false, error: 'targetUserId/targetEmail, trackId, and trackTitle are required.' },
          400,
          request
        );
      }

      const targetUser = await resolveCanonicalUser(env, {
        userId: targetUserId,
        email: targetEmail,
      });
      if (!targetUser) {
        return JSON_RESPONSE(
          { success: false, error: 'Target student account not found in KV.' },
          404,
          request
        );
      }

      if (customRecipientName) {
        targetUser.fullName = customRecipientName;
      }

      // Inspect factual KV evidence before signing
      const [progress, promoList] = await Promise.all([
        env.DEVFORGE_KV.get(`progress:${targetUser.id}`, { type: 'json' }).catch(() => null),
        env.DEVFORGE_KV.get('devforge_promo_access_v1', { type: 'json' }).catch(() => []),
      ]);

      const cleanTargetEmail = String(targetUser.email || '').toLowerCase().trim();
      const isPromoListed =
        Boolean(targetUser.hasPromoAccess) ||
        (Array.isArray(promoList) &&
          promoList.some((p: any) => p && String(p.email || p).toLowerCase().trim() === cleanTargetEmail));

      const purchasedCourses = Array.isArray(targetUser.purchasedCourses) ? targetUser.purchasedCourses : [];
      const purchasedProjects = Array.isArray(targetUser.purchasedProjects) ? targetUser.purchasedProjects : [];
      const hasAllBundle = isPromoListed || purchasedCourses.includes('all') || purchasedCourses.includes('*');

      const gaps: string[] = [];
      let verifiedScore: number | undefined =
        typeof body.examScore === 'number' && !Number.isNaN(body.examScore)
          ? Math.max(0, Math.min(100, body.examScore))
          : undefined;
      let evidenceSummary = '';

      if (certificateType === 'course') {
        const hasAccess = hasAllBundle || purchasedCourses.includes(trackId);
        if (!hasAccess) gaps.push(`No course purchase or VIP access for "${trackId}"`);

        if (isValidExamTrack(trackId)) {
          const examStatus = await loadServerExamStatus(env, targetUser, trackId);
          if (examStatus.bestScore !== null) {
            verifiedScore = examStatus.bestScore;
          }
          if (examStatus.bestScore === null || examStatus.bestScore < 70) {
            gaps.push(`Server exam bestScore is ${examStatus.bestScore ?? 'none'} (< 70%)`);
          }
          evidenceSummary = `Course access=${hasAccess}, Exam bestScore=${examStatus.bestScore ?? 'none'}`;
        } else {
          const completedCount = Array.isArray(progress?.completedLessonIds)
            ? progress.completedLessonIds.filter((id: string) => id.startsWith(trackId.split('-')[0])).length
            : 0;
          evidenceSummary = `Course access=${hasAccess}, Track completedLessons=${completedCount}`;
        }
      } else if (certificateType === 'project') {
        const hasAccess =
          hasAllBundle ||
          purchasedProjects.includes(trackId) ||
          purchasedProjects.includes('all') ||
          purchasedProjects.includes('*');
        const completedProjects: string[] = Array.isArray(progress?.completedProjectIds)
          ? progress.completedProjectIds
          : [];
        const isProjectDone = completedProjects.includes(trackId);
        if (!hasAccess) gaps.push(`No project unlock for "${trackId}"`);
        if (!isProjectDone) gaps.push(`Project "${trackId}" not marked completed in KV progress`);
        evidenceSummary = `Project access=${hasAccess}, Completed=${isProjectDone}`;
      } else if (certificateType === 'bughunter') {
        const completedBugs: string[] = Array.isArray(progress?.completedBugIds)
          ? progress.completedBugIds
          : [];
        if (completedBugs.length < TOTAL_BUG_CHALLENGES) {
          gaps.push(`BugHunter solved ${completedBugs.length}/${TOTAL_BUG_CHALLENGES}`);
        }
        evidenceSummary = `BugHunter solved=${completedBugs.length}/${TOTAL_BUG_CHALLENGES}`;
      }

      if (gaps.length > 0 && !overrideReason) {
        return JSON_RESPONSE(
          {
            success: false,
            requiresOverrideReason: true,
            gaps,
            error: `Automated checks flagged gaps (${gaps.join('; ')}). Enter a clear Support Override Reason to issue this credential.`,
          },
          400,
          request
        );
      }

      const { certificate, reusedExisting } = await issueSignedCertificateToUser(env, {
        targetUser,
        certificateType,
        trackId,
        trackTitle,
        language,
        skillsVerified,
        examScore: verifiedScore,
        issuedByAdmin: adminEmail,
        issuanceReason: overrideReason || 'Verified by SuperAdmin against KV evidence',
        revokePrevious,
      });

      await appendCertAuditLog(env, {
        action: reusedExisting ? 'recover_existing' : revokePrevious ? 'reissue' : 'issue',
        adminEmail,
        targetUserId: targetUser.id,
        targetEmail: targetUser.email,
        credentialId: certificate.credentialId,
        certificateType,
        trackId,
        evidenceSummary,
        overrideReason: overrideReason || null,
        gaps,
      });

      return JSON_RESPONSE(
        {
          success: true,
          certificate,
          reusedExisting: Boolean(reusedExisting),
          message: reusedExisting
            ? `Student already has active credential ${certificate.credentialId}. Returned existing verified certificate.`
            : `Issued verified ${certificateType} certificate ${certificate.credentialId} for ${targetUser.email}.`,
        },
        200,
        request
      );
    }

    return JSON_RESPONSE({ success: false, error: 'Unsupported action.' }, 400, request);
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Admin certificate action failed.' },
      500,
      context?.request
    );
  }
};
