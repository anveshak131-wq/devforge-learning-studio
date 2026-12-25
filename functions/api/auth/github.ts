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

/**
 * GET /api/auth/github
 * Generates authorization URL with a cryptographically secure random `state` nonce
 * and sets an ephemeral `df_oauth_state` HttpOnly cookie to prevent OAuth Login CSRF.
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  const { request, env } = context;
  const clientId = env.GITHUB_CLIENT_ID || 'Ov23lioBtxwLMBx435Zp';

  const stateBytes = new Uint8Array(16);
  crypto.getRandomValues(stateBytes);
  const state = Array.from(stateBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  const url = new URL(request.url);
  const redirectUri = `${url.origin}/api/auth/github/callback`;
  const authUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&scope=read:user,user:email&state=${state}&redirect_uri=${encodeURIComponent(redirectUri)}`;

  const isProd = !request.url.includes('localhost') && !request.url.includes('127.0.0.1');
  const cookieFlags = [
    `df_oauth_state=${state}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=600',
  ];
  if (isProd) {
    cookieFlags.push('Secure');
  }

  return JSON_RESPONSE(
    {
      success: true,
      clientId,
      authUrl,
      state,
    },
    200,
    {
      'Set-Cookie': cookieFlags.join('; '),
    },
    request
  );
};

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'auth_github',
      maxRequests: 15,
      windowSeconds: 300,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(
        rateLimit,
        'Too many GitHub authentication attempts. Please wait a few minutes before trying again.',
        request
      );
    }

    const body = (await request.json().catch(() => null)) as any;
    const { code, state: returnedState, redirectUri } = body || {};

    if (!code || typeof code !== 'string') {
      return JSON_RESPONSE({ success: false, error: 'Missing GitHub authorization code' }, 400, {}, request);
    }

    // Mandatory CSRF State Validation
    const cookieHeader = request.headers.get('Cookie') || '';
    const stateMatch = cookieHeader.match(/df_oauth_state=([^;]+)/);
    const expectedState = stateMatch ? stateMatch[1] : null;

    if (!expectedState || !returnedState || typeof returnedState !== 'string' || expectedState !== returnedState) {
      return JSON_RESPONSE(
        { success: false, error: 'OAuth state nonce missing or mismatched. Possible CSRF attack detected.' },
        403,
        {},
        request
      );
    }

    const clientId = env.GITHUB_CLIENT_ID || 'Ov23lioBtxwLMBx435Zp';
    const clientSecret = env.GITHUB_CLIENT_SECRET;
    if (!clientSecret) {
      return JSON_RESPONSE(
        { success: false, error: 'Server OAuth configuration error: GITHUB_CLIENT_SECRET is not configured.' },
        500,
        {},
        request
      );
    }

    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'DevForge-Learning-Studio',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenRes.ok) {
      return JSON_RESPONSE({ success: false, error: 'Failed to communicate with GitHub token service' }, 400, {}, request);
    }

    const tokenData: any = await tokenRes.json();
    const accessToken = tokenData.access_token;

    if (!accessToken) {
      return JSON_RESPONSE(
        {
          success: false,
          error: tokenData.error_description || tokenData.error || 'GitHub code exchange failed',
        },
        400,
        {},
        request
      );
    }

    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
        'User-Agent': 'DevForge-Learning-Studio',
      },
    });

    if (!userRes.ok) {
      return JSON_RESPONSE({ success: false, error: 'Failed to retrieve GitHub profile' }, 400, {}, request);
    }

    const ghUser: any = await userRes.json();
    if (!ghUser || !ghUser.id) {
      return JSON_RESPONSE({ success: false, error: 'Invalid GitHub user profile response' }, 400, {}, request);
    }

    let email = ghUser.email;
    if (!email) {
      try {
        const emailsRes = await fetch('https://api.github.com/user/emails', {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/json',
            'User-Agent': 'DevForge-Learning-Studio',
          },
        });
        if (emailsRes.ok) {
          const emails: any[] = await emailsRes.json();
          const primaryEmail =
            emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified) || emails[0];
          if (primaryEmail) {
            email = primaryEmail.email;
          }
        }
      } catch (err) {
        console.warn('Could not fetch secondary emails from GitHub:', err);
      }
    }

    if (!email) {
      email = `${ghUser.login}@users.noreply.github.com`;
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanName = String(ghUser.name || ghUser.login || cleanEmail.split('@')[0]).trim();
    const avatarUrl = ghUser.avatar_url || `https://avatars.githubusercontent.com/u/${ghUser.id}?v=4`;

    let user: any = null;
    const sessionToken = 'df_sess_' + crypto.randomUUID().replace(/-/g, '');

    if (env && env.DEVFORGE_KV) {
      try {
        const [existingUser, isWhitelisted] = await Promise.all([
          resolveCanonicalUser(env, { email: cleanEmail, githubId: String(ghUser.id) }),
          isEmailWhitelistedAdmin(cleanEmail, env),
        ]);

        const promoList = (await env.DEVFORGE_KV.get('devforge_promo_access_v1', { type: 'json' }).catch(() => [])) || [];
        const promoMatch = Array.isArray(promoList) && promoList.find((p: any) => p && String(p.email || p).toLowerCase().trim() === cleanEmail);
        const hasPromo = Boolean(promoMatch);

        const role = isWhitelisted ? 'admin' : (existingUser?.role === 'admin' ? 'student' : (existingUser?.role || 'student'));
        const existingCourses = Array.isArray(existingUser?.purchasedCourses) ? existingUser.purchasedCourses : [];
        const finalCourses = hasPromo
          ? Array.from(new Set([...existingCourses, 'all']))
          : existingCourses;

        user = {
          ...(existingUser || {}),
          id: existingUser?.id || `usr_gh_${ghUser.id}`,
          email: cleanEmail,
          fullName: cleanName,
          role,
          avatarUrl,
          createdAt: existingUser?.createdAt || new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
          earnedCertificateIds: Array.isArray(existingUser?.earnedCertificateIds)
            ? existingUser.earnedCertificateIds
            : [],
          githubId: String(ghUser.id),
          githubUsername: ghUser.login,
          purchasedCourses: finalCourses,
          purchasedProjects: Array.isArray(existingUser?.purchasedProjects)
            ? existingUser.purchasedProjects
            : [],
          paymentReceipts: Array.isArray(existingUser?.paymentReceipts)
            ? existingUser.paymentReceipts
            : [],
          provider: 'github',
          hasPromoAccess: hasPromo,
          promoNote: hasPromo ? (promoMatch?.note || existingUser?.promoNote) : undefined,
        };

        await dbEnsureUser(env, user);
        user = await syncUserEntitlementsToKv(env, user, sessionToken);
      } catch (err: any) {
        console.warn('KV persistence warning:', err);
      }
    }

    if (!user) {
      user = {
        id: `usr_gh_${ghUser.id}`,
        email: cleanEmail,
        fullName: cleanName,
        role: DEFAULT_SUPERADMIN_EMAILS.includes(cleanEmail) ? 'admin' : 'student',
        avatarUrl,
        createdAt: new Date().toISOString(),
        earnedCertificateIds: [],
        githubId: String(ghUser.id),
        githubUsername: ghUser.login,
        purchasedCourses: [],
        purchasedProjects: [],
        provider: 'github',
      };
    }

    const isProd = !request.url.includes('localhost') && !request.url.includes('127.0.0.1');
    const cookieFlags = [
      `df_session=${sessionToken}`,
      'Path=/',
      'HttpOnly',
      'SameSite=Lax',
      `Max-Age=${60 * 60 * 24 * 30}`,
    ];
    if (isProd) {
      cookieFlags.push('Secure');
    }

    const clearStateCookie =
      'df_oauth_state=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' + (isProd ? '; Secure' : '');

    const headers = new Headers({
      'Content-Type': 'application/json',
      ...getCorsHeaders(request),
    });
    headers.append('Set-Cookie', cookieFlags.join('; '));
    headers.append('Set-Cookie', clearStateCookie);

    return new Response(JSON.stringify({ success: true, user }), { status: 200, headers });
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'GitHub OAuth failed' },
      500,
      {},
      context?.request
    );
  }
};
