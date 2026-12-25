import { Env, getAuthenticatedSession } from '../_auth';
import { getFounderStatsFromDb, getUserUpgradeEligibility, PRICING_CATALOG } from '../_pricing';
import { getUserActiveEntitlements } from '../_commerce';
import { checkRateLimit, createRateLimitResponse, getCorsHeaders } from '../_rateLimiter';

export const onRequestOptions = async (context: { request: Request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(context?.request) });
};

export const onRequestGet = async (context: { request: Request; env: Env }) => {
  const { request, env } = context;

  const rateLimit = checkRateLimit(request, {
    keyPrefix: 'payment_config_get',
    maxRequests: 60,
    windowSeconds: 60,
  });
  if (!rateLimit.allowed) {
    return createRateLimitResponse(rateLimit, 'Rate limit exceeded: too many payment config requests.', request);
  }

  const keyId = env?.RAZORPAY_KEY_ID ? String(env.RAZORPAY_KEY_ID).trim() : '';
  const hasSecret = Boolean(env?.RAZORPAY_KEY_SECRET && String(env.RAZORPAY_KEY_SECRET).trim());
  const founder = await getFounderStatsFromDb(env);

  let upgradeEligibility = {
    canUpgradeFromSingle: false,
    canUpgradeFromTwo: false,
    recentSingleOrderId: null as string | null,
    recentTwoOrderId: null as string | null,
  };
  let entitlements = null;

  const session = await getAuthenticatedSession(request, env).catch(() => ({ authenticated: false, user: null }));
  if (session.authenticated && session.user) {
    const [upg, ents] = await Promise.all([
      getUserUpgradeEligibility(env, String(session.user.id)),
      getUserActiveEntitlements(env, session.user),
    ]);
    upgradeEligibility = upg;
    entitlements = ents;
  }

  return new Response(
    JSON.stringify({
      success: Boolean(keyId && hasSecret),
      configured: Boolean(keyId && hasSecret),
      keyId: keyId || null,
      pricing: PRICING_CATALOG,
      founder,
      upgradeEligibility,
      entitlements,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        ...getCorsHeaders(request),
      },
    }
  );
};
