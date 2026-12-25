import {
  Env,
  getAuthenticatedSession,
  resolveCanonicalUser,
  saveCanonicalUser,
} from './_auth';
import {
  computeCertificateHash,
  issueSignedCertificateToUser,
  loadUserCertificatesFromKv,
  normalizeCertificateType,
  verifyCertificateSignature,
} from './_certUtils';
import { isValidExamTrack, loadServerExamStatus } from './_examBank';
import { getUserActiveEntitlements } from './_commerce';
import { doesTrackUnlockProject } from './_pricing';
import { ALL_TRACKS } from '../_serverData/data/courses';
import { ALL_PROJECTS } from '../_serverData/data/projects';
import { checkRateLimit, createRateLimitResponse, getCorsHeaders } from './_rateLimiter';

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
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(context?.request),
  });
};

/**
 * GET /api/certificates?id=DF-PY-2026-X8K2  (public verification lookup)
 * GET /api/certificates?mine=1              (authenticated student's own certificates from KV)
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'cert_get',
      maxRequests: 40,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(
        rateLimit,
        'Rate limit exceeded: too many certificate verification requests. Please wait a moment before trying again.',
        request
      );
    }

    if (!env || !env.DEVFORGE_KV) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'DEVFORGE_KV binding is missing or unavailable.',
        },
        500,
        request
      );
    }

    const url = new URL(request.url);
    const mine = url.searchParams.get('mine');

    // Authenticated recovery/sync of the signed-in student's certificates
    if (mine === '1' || mine === 'true') {
      const session = await getAuthenticatedSession(request, env);
      if (!session.authenticated || !session.user) {
        return JSON_RESPONSE(
          { success: false, error: 'Authentication required to fetch your certificates.' },
          401,
          request
        );
      }

      const canonical = await resolveCanonicalUser(env, {
        userId: session.user.id,
        email: session.user.email,
        googleId: session.user.googleId,
        githubId: session.user.githubId,
      });
      const targetUser = canonical || session.user;
      const kvCerts = await loadUserCertificatesFromKv(env, targetUser);
      const certMap = new Map<string, any>();
      for (const c of kvCerts) {
        if (c?.credentialId) certMap.set(String(c.credentialId).toUpperCase(), c);
      }

      if (env.EXAM_DB) {
        const d1Certs = await env.EXAM_DB.prepare(
          `SELECT * FROM certificates WHERE user_id = ?`
        )
          .bind(String(targetUser.id))
          .all<any>()
          .catch(() => ({ results: [] }));
        for (const r of d1Certs.results || []) {
          const key = String(r.credential_id).toUpperCase();
          const existing = certMap.get(key);
          if (r.revoked === 1) {
            if (existing) existing.revoked = true;
          } else if (!existing) {
            certMap.set(key, {
              id: r.id,
              credentialId: r.credential_id,
              certificateType: normalizeCertificateType(r.certificate_type),
              userId: r.user_id,
              userName: r.user_name,
              trackId: r.track_id,
              trackTitle: r.track_title,
              language: r.language,
              skillsVerified: r.skills_json ? JSON.parse(r.skills_json) : [],
              examScore: r.exam_score ?? undefined,
              grade: r.grade,
              issuedAt: r.issued_at,
              verificationHash: r.verification_hash,
              revoked: false,
            });
          }
        }
      }

      const allCerts = Array.from(certMap.values());
      const activeCerts = allCerts.filter((c) => !c.revoked);

      return JSON_RESPONSE(
        {
          success: true,
          certificates: activeCerts,
          revokedCount: allCerts.length - activeCerts.length,
        },
        200,
        request
      );
    }

    const rawId = url.searchParams.get('id');
    if (!rawId || !rawId.trim()) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Credential ID parameter is required (e.g. ?id=DF-PY-2026-X8K2).',
        },
        400,
        request
      );
    }

    const cleanId = rawId.trim();
    if (!/^[A-Za-z0-9_-]{3,64}$/.test(cleanId)) {
      return JSON_RESPONSE(
        {
          success: false,
          error:
            'Invalid credential ID format. Credential IDs must match /^[A-Za-z0-9_-]{3,64}$/ (between 3 and 64 alphanumeric characters, underscores, or hyphens).',
        },
        400,
        request
      );
    }

    let certificate = await env.DEVFORGE_KV.get(`certificate:${cleanId.toUpperCase()}`, { type: 'json' }).catch(() => null);
    if (!certificate) {
      certificate = await env.DEVFORGE_KV.get(`certificate:${cleanId}`, { type: 'json' }).catch(() => null);
    }

    if (env.EXAM_DB) {
      const d1Row = await env.EXAM_DB.prepare(
        `SELECT * FROM certificates WHERE UPPER(credential_id) = UPPER(?) OR id = ? LIMIT 1`
      )
        .bind(cleanId, cleanId)
        .first<any>()
        .catch(() => null);
      if (!certificate && d1Row) {
        certificate = {
          id: d1Row.id,
          credentialId: d1Row.credential_id,
          certificateType: normalizeCertificateType(d1Row.certificate_type),
          userId: d1Row.user_id,
          userName: d1Row.user_name,
          trackId: d1Row.track_id,
          trackTitle: d1Row.track_title,
          language: d1Row.language,
          skillsVerified: d1Row.skills_json ? JSON.parse(d1Row.skills_json) : [],
          examScore: d1Row.exam_score ?? undefined,
          grade: d1Row.grade,
          issuedAt: d1Row.issued_at,
          verificationHash: d1Row.verification_hash,
          revoked: d1Row.revoked === 1,
          revokedReason: d1Row.revoked_reason || undefined,
        };
      } else if (certificate && d1Row && d1Row.revoked === 1) {
        certificate.revoked = true;
        certificate.revokedReason = d1Row.revoked_reason || certificate.revokedReason;
      }
    }

    if (!certificate) {
      return JSON_RESPONSE(
        {
          success: false,
          error: `Credential "${cleanId}" not found in DevForge verification registry.`,
        },
        404,
        request
      );
    }

    const signatureVerified = await verifyCertificateSignature(env, certificate);
    const isRevoked = certificate.revoked === true;

    return JSON_RESPONSE(
      {
        success: !isRevoked,
        certificate: {
          ...certificate,
          certificateType: normalizeCertificateType(certificate.certificateType),
          signatureVerified,
        },
        signatureVerified,
        revoked: isRevoked,
        status: isRevoked ? 'revoked' : signatureVerified ? 'valid' : 'unverified',
        error: isRevoked
          ? `Credential "${cleanId}" has been revoked${certificate.revokedReason ? `: ${certificate.revokedReason}` : '.'}`
          : undefined,
        verifiedAt: new Date().toISOString(),
        issuer: 'DevForge Academy of Software Engineering',
      },
      isRevoked ? 410 : 200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      {
        success: false,
        error: 'Failed to verify credential: ' + (err?.message || 'Internal error'),
      },
      500,
      context?.request
    );
  }
};

/**
 * POST /api/certificates
 * Strictly authenticated issuance endpoint supporting Course, Guided Project, and BugHunter certificates.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'cert_post',
      maxRequests: 5,
      windowSeconds: 600,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(
        rateLimit,
        'Certificate issuance rate limit exceeded. You may only issue up to 5 certificates per 10 minutes.',
        request
      );
    }

    if (!env || !env.DEVFORGE_KV) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'DEVFORGE_KV binding is missing or unavailable.',
        },
        500,
        request
      );
    }

    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user || !session.token) {
      return JSON_RESPONSE(
        {
          success: false,
          error: session.error || 'Authentication required. Please sign in to issue and register credentials.',
        },
        401,
        request
      );
    }

    const sessionToken = session.token;
    const sessionUser = session.user;
    const isSuperAdmin = Boolean(session.isSuperAdmin);

    const body = await request.json().catch(() => null);
    if (!body) {
      return JSON_RESPONSE({ success: false, error: 'Invalid JSON request payload.' }, 400, request);
    }

    // Authoritative Issuance for Course / Project / BugHunter
    if (body.action === 'issue') {
      const { trackId, trackTitle, language, skillsVerified, certificateType: rawType } = body;
      const certificateType = normalizeCertificateType(rawType);

      if (!trackId || !trackTitle) {
        return JSON_RESPONSE(
          { success: false, error: 'Missing trackId or trackTitle for certificate issuance.' },
          400,
          request
        );
      }

      const cleanTrackId = String(trackId).toLowerCase().trim();
      const ents = await getUserActiveEntitlements(env, sessionUser);
      const purchasedCourses = Array.isArray(sessionUser.purchasedCourses) ? sessionUser.purchasedCourses : [];
      const purchasedProjects = Array.isArray(sessionUser.purchasedProjects) ? sessionUser.purchasedProjects : [];
      const hasAllBundle =
        isSuperAdmin ||
        sessionUser.hasPromoAccess === true ||
        ents.hasAllAccess ||
        purchasedCourses.includes('all') ||
        purchasedCourses.includes('*');

      let scoreNum: number | undefined = undefined;

      if (certificateType === 'course') {
        const hasAccess = hasAllBundle || ents.ownedCourses.includes(cleanTrackId) || purchasedCourses.includes(cleanTrackId);
        if (!hasAccess) {
          return JSON_RESPONSE(
            {
              success: false,
              error: `Access denied: Enrollment or purchase is required to earn a verified certificate for track "${trackTitle}".`,
            },
            403,
            request
          );
        }

        if (isValidExamTrack(cleanTrackId)) {
          const examStatus = await loadServerExamStatus(env, sessionUser, cleanTrackId);
          let bestScore = examStatus.bestScore;
          if ((bestScore === null || bestScore < 70) && env.EXAM_DB) {
            const d1Best = await env.EXAM_DB.prepare(
              `SELECT MAX(score_percent) AS best_score FROM exam_attempts
               WHERE user_id = ? AND track_id = ? AND passed = 1 AND integrity_status = 'clean'`
            )
              .bind(String(sessionUser.id), cleanTrackId)
              .first<{ best_score: number | null }>()
              .catch(() => null);
            if (typeof d1Best?.best_score === 'number') {
              bestScore = Math.max(bestScore ?? 0, d1Best.best_score);
            }
          }
          if (!isSuperAdmin && (bestScore === null || bestScore < 70)) {
            return JSON_RESPONSE(
              {
                success: false,
                error: `Graduation requirement not met: Pass the proctored ${cleanTrackId.toUpperCase()} certification exam (70%+) before claiming this certificate.`,
              },
              403,
              request
            );
          }
          if (bestScore !== null) {
            scoreNum = bestScore;
          }
        } else if (!isSuperAdmin) {
          const matchedTrack = ALL_TRACKS.find(
            (t) => t.id.toLowerCase() === cleanTrackId || t.slug.toLowerCase() === cleanTrackId
          );
          if (matchedTrack && matchedTrack.lessons.length > 0) {
            const [progress, deletedLessons] = await Promise.all([
              env.DEVFORGE_KV.get(`progress:${sessionUser.id}`, { type: 'json' }).catch(() => null),
              env.DEVFORGE_KV.get('devforge_deleted_lessons_v1', { type: 'json' }).catch(() => []),
            ]);
            const deletedSet = new Set<string>(Array.isArray(deletedLessons) ? deletedLessons : []);
            const requiredLessonIds = matchedTrack.lessons
              .filter((l) => !deletedSet.has(l.id))
              .map((l) => l.id);
            const completedSet = new Set<string>(
              Array.isArray(progress?.completedLessonIds) ? progress.completedLessonIds : []
            );
            const completedTrackCount = requiredLessonIds.filter((id) => completedSet.has(id)).length;
            if (requiredLessonIds.length > 0 && completedTrackCount < requiredLessonIds.length) {
              return JSON_RESPONSE(
                {
                  success: false,
                  error: `Course completion requirement not met: Complete all ${requiredLessonIds.length} topics in "${trackTitle}" (${completedTrackCount}/${requiredLessonIds.length} completed) before claiming this certificate.`,
                },
                403,
                request
              );
            }
          }
        }
      } else if (certificateType === 'project') {
        const matchedProj = ALL_PROJECTS.find(
          (p) => p.id.toLowerCase() === cleanTrackId || p.slug.toLowerCase() === cleanTrackId
        );
        const courseUnlocksProject = matchedProj
          ? doesTrackUnlockProject([...ents.ownedCourses, ...purchasedCourses], matchedProj)
          : false;
        const hasProjectAccess =
          hasAllBundle ||
          ents.hasAllProjects ||
          ents.ownedProjects.includes(cleanTrackId) ||
          purchasedProjects.includes(cleanTrackId) ||
          purchasedProjects.includes('all') ||
          purchasedProjects.includes('*') ||
          courseUnlocksProject;

        if (!hasProjectAccess) {
          return JSON_RESPONSE(
            {
              success: false,
              error: `Access denied: Project unlock or All-Access Pass required for "${trackTitle}".`,
            },
            403,
            request
          );
        }

        const progress = await env.DEVFORGE_KV.get(`progress:${sessionUser.id}`, { type: 'json' }).catch(() => null);
        const completedProjects: string[] = Array.isArray(progress?.completedProjectIds)
          ? progress.completedProjectIds
          : [];
        if (!isSuperAdmin && !completedProjects.includes(cleanTrackId)) {
          return JSON_RESPONSE(
            {
              success: false,
              error: `Completion requirement not met: Finish all milestones in "${trackTitle}" before claiming your project certificate.`,
            },
            403,
            request
          );
        }
      } else if (certificateType === 'bughunter') {
        const progress = await env.DEVFORGE_KV.get(`progress:${sessionUser.id}`, { type: 'json' }).catch(() => null);
        const completedBugs: string[] = Array.isArray(progress?.completedBugIds)
          ? progress.completedBugIds
          : [];
        if (!isSuperAdmin && completedBugs.length < TOTAL_BUG_CHALLENGES) {
          return JSON_RESPONSE(
            {
              success: false,
              error: `Solve all ${TOTAL_BUG_CHALLENGES} BugHunter PR simulations (${completedBugs.length}/${TOTAL_BUG_CHALLENGES} solved) to claim the Production Debugger certificate.`,
            },
            403,
            request
          );
        }
      }

      const { certificate, reusedExisting } = await issueSignedCertificateToUser(env, {
        targetUser: sessionUser,
        sessionToken,
        certificateType,
        trackId: cleanTrackId,
        trackTitle: String(trackTitle).trim(),
        language: String(language || cleanTrackId).trim(),
        skillsVerified: Array.isArray(skillsVerified) ? skillsVerified : [],
        examScore: scoreNum,
      });

      return JSON_RESPONSE(
        {
          success: true,
          credentialId: certificate.credentialId,
          certificate,
          reusedExisting: Boolean(reusedExisting),
          message: reusedExisting
            ? 'Loaded your existing verified DevForge certificate.'
            : 'Graduation certificate officially verified, signed, and issued by DevForge.',
        },
        200,
        request
      );
    }

    // Legacy Direct Registration (SuperAdmin Only)
    if (!isSuperAdmin) {
      return JSON_RESPONSE(
        {
          success: false,
          error:
            'Access denied: Direct certificate payload registration is restricted to SuperAdmins. Please earn credentials through track/project/bughunter issuance (action: "issue").',
        },
        403,
        request
      );
    }

    const cert = body?.certificate;
    if (!cert || !cert.credentialId || !cert.trackTitle) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Invalid certificate payload. Required fields: credentialId, trackTitle.',
        },
        400,
        request
      );
    }

    const cleanCredId = String(cert.credentialId).trim().toUpperCase();
    if (!/^[A-Za-z0-9_-]{3,64}$/.test(cleanCredId)) {
      return JSON_RESPONSE(
        {
          success: false,
          error: 'Invalid credential ID format in payload. Credential IDs must match /^[A-Za-z0-9_-]{3,64}$/.',
        },
        400,
        request
      );
    }

    const existingCert = await env.DEVFORGE_KV.get(`certificate:${cleanCredId}`, { type: 'json' }).catch(() => null);
    if (existingCert) {
      return JSON_RESPONSE(
        {
          success: true,
          credentialId: cleanCredId,
          certificate: existingCert,
          message: 'Certificate is already registered and verified.',
        },
        200,
        request
      );
    }

    const certType = normalizeCertificateType(cert.certificateType);
    const trackId = String(cert.trackId || '').toLowerCase().trim();
    const verifiedUserName = cert.userName
      ? String(cert.userName).trim()
      : String(sessionUser.fullName || sessionUser.email.split('@')[0]).trim();
    const verifiedUserId = sessionUser.id;
    const issuedAt = cert.issuedAt || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const verificationHash = await computeCertificateHash(env, {
      credentialId: cleanCredId,
      certificateType: certType,
      userId: verifiedUserId,
      trackId,
      examScore: typeof cert.examScore === 'number' ? cert.examScore : undefined,
      grade: cert.grade || 'Honors',
      issuedAt,
    });

    const securedCert = {
      ...cert,
      credentialId: cleanCredId,
      certificateType: certType,
      userId: verifiedUserId,
      userName: verifiedUserName,
      issuedAt,
      verificationHash,
      registeredAt: new Date().toISOString(),
      issuer: 'DevForge Academy of Software Engineering',
    };

    const writes: Promise<void>[] = [
      env.DEVFORGE_KV.put(`certificate:${cleanCredId}`, JSON.stringify(securedCert)),
    ];
    if (cert.id && typeof cert.id === 'string' && cert.id.trim() !== cleanCredId) {
      writes.push(env.DEVFORGE_KV.put(`certificate:${cert.id.trim()}`, JSON.stringify(securedCert)));
    }

    sessionUser.earnedCertificateIds = Array.isArray(sessionUser.earnedCertificateIds)
      ? sessionUser.earnedCertificateIds
      : [];
    if (!sessionUser.earnedCertificateIds.includes(cleanCredId)) {
      sessionUser.earnedCertificateIds.push(cleanCredId);
      writes.push(saveCanonicalUser(env, sessionUser, sessionToken));
    }

    await Promise.all(writes);

    return JSON_RESPONSE(
      {
        success: true,
        credentialId: cleanCredId,
        certificate: securedCert,
        message: 'Certificate successfully verified and registered to public verification registry.',
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      {
        success: false,
        error: 'Failed to persist certificate: ' + (err?.message || 'Internal error'),
      },
      500,
      context?.request
    );
  }
};
