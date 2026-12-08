import { Env, getAuthenticatedSession, saveCanonicalUser } from './_auth';
import { isValidExamTrack, loadServerExamStatus, signWithHmacSha256 } from './_examBank';
import { checkRateLimit, createRateLimitResponse, getCorsHeaders } from './_rateLimiter';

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
 * GET /api/certificates?id=DF-PY-2026-X8K2
 * Public read-only verification endpoint: verifies authentic credentials by ID from Cloudflare KV
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    // Rate limiting: max 40 verification lookups per minute per IP to prevent scraper exhaustion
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
      return JSON_RESPONSE({
        success: false,
        error: 'DEVFORGE_KV binding is missing or unavailable.',
      }, 500, request);
    }

    const url = new URL(request.url);
    const rawId = url.searchParams.get('id');

    if (!rawId || !rawId.trim()) {
      return JSON_RESPONSE({
        success: false,
        error: 'Credential ID parameter is required (e.g. ?id=DF-PY-2026-X8K2).',
      }, 400, request);
    }

    const cleanId = rawId.trim();

    // Validate ID length & alphanumeric format before querying KV
    if (!/^[A-Za-z0-9_-]{3,64}$/.test(cleanId)) {
      return JSON_RESPONSE({
        success: false,
        error: 'Invalid credential ID format. Credential IDs must match /^[A-Za-z0-9_-]{3,64}$/ (between 3 and 64 alphanumeric characters, underscores, or hyphens).',
      }, 400, request);
    }

    // Look up by exact key or uppercase credential key
    let certificate = await env.DEVFORGE_KV.get(`certificate:${cleanId.toUpperCase()}`, { type: 'json' }).catch(() => null);

    if (!certificate) {
      certificate = await env.DEVFORGE_KV.get(`certificate:${cleanId}`, { type: 'json' }).catch(() => null);
    }

    if (!certificate) {
      return JSON_RESPONSE({
        success: false,
        error: `Credential "${cleanId}" not found in DevForge verification registry.`,
      }, 404, request);
    }

    return JSON_RESPONSE({
      success: true,
      certificate,
      verifiedAt: new Date().toISOString(),
      issuer: 'DevForge Academy of Software Engineering',
    }, 200, request);
  } catch (err: any) {
    return JSON_RESPONSE({
      success: false,
      error: 'Failed to verify credential: ' + (err?.message || 'Internal error'),
    }, 500, context?.request);
  }
};

/**
 * POST /api/certificates
 * Strictly authenticated registration & issuance endpoint.
 * Enforces course enrollment eligibility, session ownership, anti-overwrite protection,
 * and generates server-side cryptographic SHA-256 signatures.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    // Rate limiting: max 5 certificate registration/issuance requests per 10 minutes per IP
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
      return JSON_RESPONSE({
        success: false,
        error: 'DEVFORGE_KV binding is missing or unavailable.',
      }, 500, request);
    }

    // 1. Authenticate caller session from canonical KV store
    const session = await getAuthenticatedSession(request, env);
    if (!session.authenticated || !session.user || !session.token) {
      return JSON_RESPONSE({
        success: false,
        error: session.error || 'Authentication required. Please sign in to issue and register credentials.',
      }, 401, request);
    }

    const sessionToken = session.token;
    const sessionUser = session.user;
    const isSuperAdmin = Boolean(session.isSuperAdmin);

    const body = await request.json().catch(() => null);
    if (!body) {
      return JSON_RESPONSE({ success: false, error: 'Invalid JSON request payload.' }, 400, request);
    }

    // 2. Action: Server-Side Authoritative Issuance (action: 'issue')
    if (body.action === 'issue') {
      const { trackId, trackTitle, language, skillsVerified } = body;
      if (!trackId || !trackTitle) {
        return JSON_RESPONSE({ success: false, error: 'Missing trackId or trackTitle for certificate issuance.' }, 400, request);
      }

      const cleanTrackId = String(trackId).toLowerCase().trim();

      // Enrollment & Course Access Check
      const purchasedCourses = Array.isArray(sessionUser.purchasedCourses) ? sessionUser.purchasedCourses : [];
      const hasAccess =
        isSuperAdmin ||
        sessionUser.hasPromoAccess === true ||
        purchasedCourses.includes(cleanTrackId) ||
        purchasedCourses.includes('all') ||
        purchasedCourses.includes('*');

      if (!hasAccess) {
        return JSON_RESPONSE({
          success: false,
          error: `Access denied: Enrollment or purchase is required to earn a verified certificate for track "${trackTitle}".`,
        }, 403, request);
      }

      // Server-side Exam Score Verification for accredited tracks (Python & SQL)
      let scoreNum: number | undefined = undefined;
      if (isValidExamTrack(cleanTrackId)) {
        const examStatus = await loadServerExamStatus(env, sessionUser, cleanTrackId);
        if (!isSuperAdmin && (examStatus.bestScore === null || examStatus.bestScore < 70)) {
          return JSON_RESPONSE({
            success: false,
            error: `Graduation requirement not met: Pass the proctored ${cleanTrackId.toUpperCase()} certification exam (70%+) before claiming this certificate.`,
          }, 403, request);
        }
        if (examStatus.bestScore !== null) {
          scoreNum = examStatus.bestScore;
        }
      }

      // Compute grade server-side based on verified exam score
      const grade = (scoreNum !== undefined && scoreNum >= 90)
        ? 'Distinction'
        : (scoreNum !== undefined && scoreNum >= 80)
        ? 'High Honors'
        : 'Honors';

      // Generate authoritative credential ID: DF-TR-YEAR-XXXX
      const langPrefix = cleanTrackId.substring(0, 2).toUpperCase();
      const randomPart = crypto.randomUUID().replace(/-/g, '').substring(0, 6).toUpperCase();
      const year = new Date().getFullYear();
      const credentialId = `DF-${langPrefix}-${year}-${randomPart}`;
      const issuedAt = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

      // Generate server-side HMAC-SHA256 signature
      const signingSecret =
        env.CERT_SIGNING_SECRET ||
        env.GITHUB_CLIENT_SECRET ||
        'devforge_server_signing_secret';
      const hashData = `${credentialId}|${sessionUser.id}|${cleanTrackId}|${scoreNum ?? 'PASS'}|${grade}|${issuedAt}`;
      const hashHex = (await signWithHmacSha256(signingSecret, hashData)).substring(0, 24);

      const certificate = {
        id: 'cert_' + crypto.randomUUID().replace(/-/g, '').substring(0, 8),
        credentialId,
        userId: sessionUser.id,
        userName: sessionUser.fullName || sessionUser.email.split('@')[0],
        trackId: cleanTrackId,
        trackTitle,
        language: language || cleanTrackId,
        skillsVerified: Array.isArray(skillsVerified) ? skillsVerified : [],
        examScore: scoreNum,
        grade,
        issuedAt,
        registeredAt: new Date().toISOString(),
        verificationHash: `df_v_${hashHex}`,
        issuer: 'DevForge Academy of Software Engineering',
      };

      // Persist to Cloudflare KV
      const writes: Promise<void>[] = [
        env.DEVFORGE_KV.put(`certificate:${credentialId}`, JSON.stringify(certificate)),
        env.DEVFORGE_KV.put(`certificate:${certificate.id}`, JSON.stringify(certificate)),
      ];

      // Add to user's earned credentials on canonical KV record
      sessionUser.earnedCertificateIds = Array.isArray(sessionUser.earnedCertificateIds)
        ? sessionUser.earnedCertificateIds
        : [];
      if (!sessionUser.earnedCertificateIds.includes(credentialId)) {
        sessionUser.earnedCertificateIds.push(credentialId);
        writes.push(saveCanonicalUser(env, sessionUser, sessionToken));
      }

      await Promise.all(writes);

      return JSON_RESPONSE({
        success: true,
        credentialId,
        certificate,
        message: 'Graduation certificate officially verified, signed, and issued by DevForge.',
      }, 200, request);
    }

    // 3. Action: Register / Sync existing certificate payload (SuperAdmin Only)
    if (!isSuperAdmin) {
      return JSON_RESPONSE({
        success: false,
        error: 'Access denied: Direct certificate payload registration is deprecated and restricted to SuperAdmins. Please earn credentials through track examination (action: "issue").',
      }, 403, request);
    }

    const cert = body?.certificate;
    if (!cert || !cert.credentialId || !cert.trackTitle) {
      return JSON_RESPONSE({
        success: false,
        error: 'Invalid certificate payload. Required fields: credentialId, trackTitle.',
      }, 400, request);
    }

    const cleanCredId = String(cert.credentialId).trim().toUpperCase();
    if (!/^[A-Za-z0-9_-]{3,64}$/.test(cleanCredId)) {
      return JSON_RESPONSE({
        success: false,
        error: 'Invalid credential ID format in payload. Credential IDs must match /^[A-Za-z0-9_-]{3,64}$/.',
      }, 400, request);
    }
    const trackId = String(cert.trackId || '').toLowerCase().trim();

    // Check course enrollment eligibility
    const purchasedCourses = Array.isArray(sessionUser.purchasedCourses) ? sessionUser.purchasedCourses : [];
    const hasAccess =
      isSuperAdmin ||
      sessionUser.hasPromoAccess === true ||
      purchasedCourses.includes(trackId) ||
      purchasedCourses.includes('all') ||
      purchasedCourses.includes('*');

    if (!hasAccess && trackId) {
      return JSON_RESPONSE({
        success: false,
        error: `Access denied: Enrollment or purchase is required to register a certificate for track "${trackId}".`,
      }, 403, request);
    }

    // Anti-Overwrite Protection: Check if this credential ID already exists in KV
    const existingCert = await env.DEVFORGE_KV.get(`certificate:${cleanCredId}`, { type: 'json' }).catch(() => null);
    if (existingCert) {
      if (existingCert.userId !== sessionUser.id && !isSuperAdmin) {
        return JSON_RESPONSE({
          success: false,
          error: 'Security Alert: Credential ID already exists and is locked to another recipient. Overwriting is strictly prohibited.',
        }, 403, request);
      }

      return JSON_RESPONSE({
        success: true,
        credentialId: cleanCredId,
        certificate: existingCert,
        message: 'Certificate is already registered and verified.',
      }, 200, request);
    }

    const verifiedUserName = (isSuperAdmin && cert.userName) 
      ? String(cert.userName).trim() 
      : String(sessionUser.fullName || sessionUser.email.split('@')[0]).trim();

    const verifiedUserId = sessionUser.id;
    const issuedAt = cert.issuedAt || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const signingSecret =
      env.CERT_SIGNING_SECRET ||
      env.GITHUB_CLIENT_SECRET ||
      'devforge_server_signing_secret';
    const hashData = `${cleanCredId}|${verifiedUserId}|${trackId}|${cert.examScore ?? 'PASS'}|${cert.grade || 'Honors'}|${issuedAt}`;
    const hashHex = (await signWithHmacSha256(signingSecret, hashData)).substring(0, 24);

    const securedCert = {
      ...cert,
      credentialId: cleanCredId,
      userId: verifiedUserId,
      userName: verifiedUserName,
      issuedAt,
      verificationHash: `df_v_${hashHex}`,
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

    return JSON_RESPONSE({
      success: true,
      credentialId: cleanCredId,
      certificate: securedCert,
      message: 'Certificate successfully verified and registered to public verification registry.',
    }, 200, request);
  } catch (err: any) {
    return JSON_RESPONSE({
      success: false,
      error: 'Failed to persist certificate: ' + (err?.message || 'Internal error'),
    }, 500, context?.request);
  }
};
