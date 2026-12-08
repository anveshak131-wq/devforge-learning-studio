import {
  Env,
  isEmailWhitelistedAdmin,
  resolveCanonicalUser,
  saveCanonicalUser,
} from '../../_auth';

export const onRequestGet = async (context: { request: Request; env: Env }) => {
  const { request, env } = context;
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const returnedState = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  if (error || !code) {
    return Response.redirect(
      `${url.origin}/?auth_error=${encodeURIComponent(error || 'GitHub authentication was cancelled')}`,
      302
    );
  }

  // Strict CSRF Verification: Check returned state against ephemeral HttpOnly state cookie
  const cookieHeader = request.headers.get('Cookie') || '';
  const stateMatch = cookieHeader.match(/df_oauth_state=([^;]+)/);
  const expectedState = stateMatch ? stateMatch[1] : null;

  if (!expectedState || !returnedState || expectedState !== returnedState) {
    return Response.redirect(
      `${url.origin}/?auth_error=${encodeURIComponent('Security verification failed: OAuth state mismatch or expired. Please try signing in again.')}`,
      302
    );
  }

  try {
    const clientId = env.GITHUB_CLIENT_ID || 'Ov23lioBtxwLMBx435Zp';
    const clientSecret = env.GITHUB_CLIENT_SECRET;
    if (!clientSecret) {
      return Response.redirect(
        `${url.origin}/?auth_error=${encodeURIComponent('Server OAuth secret is not configured.')}`,
        302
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
      }),
    });

    if (!tokenRes.ok) {
      return Response.redirect(
        `${url.origin}/?auth_error=${encodeURIComponent('Failed to communicate with GitHub token service')}`,
        302
      );
    }

    const tokenData: any = await tokenRes.json();
    const accessToken = tokenData.access_token;

    if (!accessToken) {
      return Response.redirect(
        `${url.origin}/?auth_error=${encodeURIComponent(tokenData.error_description || 'Failed to exchange authorization token')}`,
        302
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
      return Response.redirect(
        `${url.origin}/?auth_error=${encodeURIComponent('Failed to retrieve GitHub profile')}`,
        302
      );
    }

    const ghUser: any = await userRes.json();
    if (!ghUser || !ghUser.id) {
      return Response.redirect(
        `${url.origin}/?auth_error=${encodeURIComponent('Invalid GitHub profile payload')}`,
        302
      );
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
          if (primaryEmail) email = primaryEmail.email;
        }
      } catch (e) {
        console.warn('Email fetch error:', e);
      }
    }

    if (!email) {
      email = `${ghUser.login}@users.noreply.github.com`;
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanName = String(ghUser.name || ghUser.login || cleanEmail.split('@')[0]).trim();
    const avatarUrl = ghUser.avatar_url || `https://avatars.githubusercontent.com/u/${ghUser.id}?v=4`;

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
          : existingCourses.filter((c: string) => c !== 'all' && c !== '*');

        const user = {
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

        await saveCanonicalUser(env, user, sessionToken);
      } catch (e) {
        console.warn('KV callback warning:', e);
      }
    }

    const isProd = !request.url.includes('localhost') && !request.url.includes('127.0.0.1');
    const sessionCookieFlags = [
      `df_session=${sessionToken}`,
      'Path=/',
      'HttpOnly',
      'SameSite=Lax',
      `Max-Age=${60 * 60 * 24 * 30}`,
    ];
    if (isProd) {
      sessionCookieFlags.push('Secure');
    }

    const clearStateCookie =
      'df_oauth_state=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' + (isProd ? '; Secure' : '');

    const responseHeaders = new Headers();
    responseHeaders.set('Location', `${url.origin}/?auth_success=github`);
    responseHeaders.append('Set-Cookie', sessionCookieFlags.join('; '));
    responseHeaders.append('Set-Cookie', clearStateCookie);

    return new Response(null, {
      status: 302,
      headers: responseHeaders,
    });
  } catch (err: any) {
    return Response.redirect(`${url.origin}/?auth_error=${encodeURIComponent(err?.message || 'OAuth error')}`, 302);
  }
};
