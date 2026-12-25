import {
  Env,
  DEFAULT_SUPERADMIN_EMAILS,
  isEmailWhitelistedAdmin,
  resolveCanonicalUser,
  saveCanonicalUser,
} from '../_auth';
import { dbEnsureUser, syncUserEntitlementsToKv } from '../_commerce';
import { checkRateLimit, createRateLimitResponse, getCorsHeaders } from '../_rateLimiter';

const JSON_RESPONSE = (data: any, status = 200, extraHeaders: Record<string, string> = {}, request?: Request) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...getCorsHeaders(request),
      ...extraHeaders,
    },
  });

export const onRequestOptions = async (context: { request: Request }) => {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(context?.request),
  });
};

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'auth_google',
      maxRequests: 15,
      windowSeconds: 300,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(
        rateLimit,
        'Too many Google sign-in attempts. Please wait a few minutes before trying again.',
        request
      );
    }

    let body: any = null;
    try {
      body = await request.json();
    } catch {
      return JSON_RESPONSE({ success: false, error: 'Invalid JSON request body' }, 400, {}, request);
    }

    const { credential } = body || {};
    if (!credential || typeof credential !== 'string') {
      return JSON_RESPONSE({ success: false, error: 'Missing Google credential token' }, 400, {}, request);
    }

    const googleVerifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );

    if (!googleVerifyRes.ok) {
      const errText = await googleVerifyRes.text();
      return JSON_RESPONSE(
        { success: false, error: 'Google verification failed: ' + (errText || 'Invalid token') },
        401,
        {},
        request
      );
    }

    const googlePayload: any = await googleVerifyRes.json();
    const { sub, email, email_verified, name, picture, aud } = googlePayload;

    const EXPECTED_CLIENT_ID = '645430880987-cluo72d1jufag51hatsfaq5fo6q2pc0s.apps.googleusercontent.com';
    const allowedClientIds = [EXPECTED_CLIENT_ID, env?.GOOGLE_CLIENT_ID].filter(Boolean);
    if (!aud || !allowedClientIds.includes(aud)) {
      return JSON_RESPONSE(
        { success: false, error: 'Google token audience mismatch' },
        401,
        {},
        request
      );
    }

    if (!email || (email_verified !== 'true' && email_verified !== true)) {
      return JSON_RESPONSE(
        { success: false, error: 'Google account email is not verified or unavailable.' },
        401,
        {},
        request
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanName = String(name || cleanEmail.split('@')[0]).trim();
    const avatarUrl = picture || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanName)}`;

    let user: any = null;
    const sessionToken = 'df_sess_' + crypto.randomUUID().replace(/-/g, '');

    if (env && env.DEVFORGE_KV) {
      try {
        const [existing, isSuperAdmin] = await Promise.all([
          resolveCanonicalUser(env, { email: cleanEmail, googleId: sub }),
          isEmailWhitelistedAdmin(cleanEmail, env),
        ]);

        const computedRole = isSuperAdmin ? 'admin' : (existing?.role === 'admin' ? 'student' : (existing?.role || 'student'));

        const promoList = (await env.DEVFORGE_KV.get('devforge_promo_access_v1', { type: 'json' }).catch(() => [])) || [];
        const promoMatch = Array.isArray(promoList) && promoList.find((p: any) => p && String(p.email || p).toLowerCase().trim() === cleanEmail);
        const hasPromo = Boolean(promoMatch);

        const existingCourses = Array.isArray(existing?.purchasedCourses) ? existing.purchasedCourses : [];
        const finalCourses = hasPromo
          ? Array.from(new Set([...existingCourses, 'all']))
          : existingCourses;

        if (existing) {
          user = {
            ...existing,
            googleId: sub,
            email: cleanEmail,
            fullName: cleanName || existing.fullName,
            avatarUrl: avatarUrl || existing.avatarUrl,
            purchasedCourses: finalCourses,
            earnedCertificateIds: existing.earnedCertificateIds || [],
            role: computedRole,
            provider: 'google',
            hasPromoAccess: hasPromo,
            promoNote: hasPromo ? (promoMatch?.note || existing.promoNote) : undefined,
            lastLoginAt: new Date().toISOString(),
          };
        } else {
          user = {
            id: 'usr_g_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
            googleId: sub,
            email: cleanEmail,
            fullName: cleanName,
            role: computedRole,
            avatarUrl,
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString(),
            earnedCertificateIds: [],
            purchasedCourses: hasPromo ? ['all'] : [],
            purchasedProjects: [],
            paymentReceipts: [],
            provider: 'google',
            hasPromoAccess: hasPromo,
            promoNote: promoMatch?.note,
          };
        }

        await dbEnsureUser(env, user);
        user = await syncUserEntitlementsToKv(env, user, sessionToken);
      } catch (kvErr) {
        console.error('KV error during Google auth:', kvErr);
      }
    }

    if (!user) {
      const isSuperAdminFallback = DEFAULT_SUPERADMIN_EMAILS.includes(cleanEmail);
      user = {
        id: 'usr_g_' + String(sub || '').slice(-8),
        googleId: sub,
        email: cleanEmail,
        fullName: cleanName,
        role: isSuperAdminFallback ? 'admin' : 'student',
        avatarUrl,
        createdAt: new Date().toISOString(),
        earnedCertificateIds: [],
        purchasedCourses: [],
        purchasedProjects: [],
        provider: 'google',
      };
    }

    const isProd = !request.url.includes('localhost') && !request.url.includes('127.0.0.1');
    const cookieFlags = [
      `df_session=${sessionToken}`,
      'Path=/',
      'HttpOnly',
      'SameSite=Lax',
      'Max-Age=2592000',
    ];
    if (isProd) cookieFlags.push('Secure');

    return JSON_RESPONSE(
      { success: true, user },
      200,
      { 'Set-Cookie': cookieFlags.join('; ') },
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      {
        success: false,
        error: err?.message || 'Internal server error processing Google sign-in',
      },
      500,
      {},
      context?.request
    );
  }
};
