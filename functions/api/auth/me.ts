import {
  Env,
  extractSessionToken,
  isEmailWhitelistedAdmin,
  resolveCanonicalUser,
  saveCanonicalUser,
} from '../_auth';
import { dbEnsureUser, getUserActiveEntitlements, syncUserEntitlementsToKv } from '../_commerce';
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
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(context?.request),
  });
};

export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'auth_me_get',
      maxRequests: 60,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded: too many session check requests.', request);
    }

    const token = extractSessionToken(request);
    if (!token) {
      return JSON_RESPONSE({ success: false, user: null }, 200, request);
    }

    if (env && env.DEVFORGE_KV) {
      const sessionUser = await env.DEVFORGE_KV.get(`session:${token}`, { type: 'json' }).catch(() => null);
      if (sessionUser && sessionUser.email) {
        const canonical = await resolveCanonicalUser(env, {
          userId: sessionUser.id,
          email: sessionUser.email,
          googleId: sessionUser.googleId,
          githubId: sessionUser.githubId,
        });
        const baseUser = canonical || sessionUser;
        const cleanEmail = String(baseUser.email).trim().toLowerCase();

        const [isWhitelisted, promoList] = await Promise.all([
          isEmailWhitelistedAdmin(cleanEmail, env),
          env.DEVFORGE_KV.get('devforge_promo_access_v1', { type: 'json' }).catch(() => []),
        ]);

        const promoMatch = Array.isArray(promoList) && promoList.find((p: any) => p && String(p.email || p).toLowerCase().trim() === cleanEmail);
        const hasPromo = Boolean(promoMatch);

        const updatedRole = isWhitelisted ? 'admin' : (baseUser.role === 'admin' ? 'student' : (baseUser.role || 'student'));
        const baseWithMeta = {
          ...baseUser,
          role: updatedRole,
          hasPromoAccess: hasPromo,
          promoNote: hasPromo ? (promoMatch?.note || baseUser.promoNote) : undefined,
        };

        const ents = await getUserActiveEntitlements(env, baseWithMeta);
        const courseSet = new Set<string>(ents.ownedCourses);
        if (ents.hasAllAccess) courseSet.add('all');
        const projectSet = new Set<string>(ents.ownedProjects);
        if (ents.hasAllProjects || ents.hasAllAccess) projectSet.add('all');
        const finalCourses = Array.from(courseSet);
        const finalProjects = Array.from(projectSet);

        const resolvedUser = {
          ...baseWithMeta,
          purchasedCourses: finalCourses,
          purchasedProjects: finalProjects,
        };

        if (
          sessionUser.role !== updatedRole ||
          sessionUser.hasPromoAccess !== hasPromo ||
          JSON.stringify(sessionUser.purchasedCourses || []) !== JSON.stringify(finalCourses) ||
          JSON.stringify(sessionUser.purchasedProjects || []) !== JSON.stringify(finalProjects)
        ) {
          await dbEnsureUser(env, resolvedUser);
          const synced = await syncUserEntitlementsToKv(env, resolvedUser, token).catch(() => resolvedUser);
          return JSON_RESPONSE({ success: true, user: synced }, 200, request);
        }

        return JSON_RESPONSE({ success: true, user: resolvedUser }, 200, request);
      }
    }

    return JSON_RESPONSE({ success: false, user: null }, 200, request);
  } catch (err: any) {
    return JSON_RESPONSE({ success: false, error: err?.message, user: null }, 500, context?.request);
  }
};
