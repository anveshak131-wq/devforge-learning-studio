export interface D1PreparedStatement {
  bind: (...values: unknown[]) => D1PreparedStatement;
  first: <T = Record<string, unknown>>(colName?: string) => Promise<T | null>;
  all: <T = Record<string, unknown>>() => Promise<{ results: T[]; success: boolean; meta?: unknown }>;
  run: () => Promise<{ success: boolean; meta?: { changes?: number; last_row_id?: number } }>;
}

export interface D1Database {
  prepare: (query: string) => D1PreparedStatement;
  batch: <T = unknown>(statements: D1PreparedStatement[]) => Promise<Array<{ results: T[]; success: boolean }>>;
}

export interface Env {
  DEVFORGE_KV?: {
    get: (key: string, options?: { type?: 'text' | 'json' | 'arrayBuffer' | 'stream' }) => Promise<any>;
    put: (key: string, value: string | ArrayBuffer | ReadableStream, options?: any) => Promise<void>;
    delete: (key: string) => Promise<void>;
  };
  EXAM_DB?: D1Database;
  ADMIN_EMAILS?: string;
  GOOGLE_CLIENT_ID?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  CERT_SIGNING_SECRET?: string;
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  RAZORPAY_WEBHOOK_SECRET?: string;
}

export const DEFAULT_SUPERADMIN_EMAILS = [
  'support.privatetoolbox@gmail.com',
  'anveshkoganti54@gmail.com',
];

export function extractSessionToken(request: Request): string | null {
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(/df_session=([^;]+)/);
  if (match) {
    return match[1];
  }
  const authHeader = request.headers.get('Authorization') || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }
  return null;
}

export async function isEmailWhitelistedAdmin(cleanEmail: string, env: Env): Promise<boolean> {
  if (!cleanEmail) return false;
  if (DEFAULT_SUPERADMIN_EMAILS.includes(cleanEmail)) return true;
  const envAdmins = env.ADMIN_EMAILS
    ? env.ADMIN_EMAILS.split(',').map((e: string) => e.trim().toLowerCase())
    : [];
  if (envAdmins.includes(cleanEmail)) return true;

  if (env.DEVFORGE_KV) {
    const customAdmins = (await env.DEVFORGE_KV.get('devforge_admin_whitelist_v1', { type: 'json' }).catch(() => [])) || [];
    if (
      Array.isArray(customAdmins) &&
      customAdmins.map((e: string) => String(e).toLowerCase().trim()).includes(cleanEmail)
    ) {
      return true;
    }
  }
  return false;
}

function mergeStringArrays(...lists: any[]): string[] {
  const set = new Set<string>();
  for (const list of lists) {
    if (Array.isArray(list)) {
      for (const item of list) {
        if (typeof item === 'string' && item.trim()) set.add(item.trim());
      }
    }
  }
  return Array.from(set);
}

/**
 * Resolves a user from the canonical `user:id:<userId>` KV record via `idx:*` index keys,
 * migrating/merging any legacy `user:email:*` / `user:google:*` / `user:github:*` records seamlessly.
 */
export async function resolveCanonicalUser(
  env: Env,
  lookup: { userId?: string; email?: string; googleId?: string; githubId?: string }
): Promise<any | null> {
  if (!env?.DEVFORGE_KV) return null;
  const kv = env.DEVFORGE_KV;

  const cleanEmail = lookup.email ? String(lookup.email).trim().toLowerCase() : '';
  const googleId = lookup.googleId ? String(lookup.googleId).trim() : '';
  const githubId = lookup.githubId ? String(lookup.githubId).trim() : '';

  const [idxEmail, idxGoogle, idxGithub] = await Promise.all([
    cleanEmail ? kv.get(`idx:email:${cleanEmail}`, { type: 'text' }).catch(() => null) : Promise.resolve(null),
    googleId ? kv.get(`idx:google:${googleId}`, { type: 'text' }).catch(() => null) : Promise.resolve(null),
    githubId ? kv.get(`idx:github:${githubId}`, { type: 'text' }).catch(() => null) : Promise.resolve(null),
  ]);

  const candidateIds = Array.from(
    new Set([lookup.userId, idxGoogle, idxGithub, idxEmail].filter((v): v is string => Boolean(v && v.trim())))
  );

  let canonicalUser: any = null;
  for (const id of candidateIds) {
    const rec = await kv.get(`user:id:${id}`, { type: 'json' }).catch(() => null);
    if (rec && rec.id) {
      canonicalUser = rec;
      break;
    }
  }

  // Fallback & merge any legacy keys if canonical user wasn't found or has missing fields
  const [legacyEmail, legacyGoogle, legacyGithub] = await Promise.all([
    cleanEmail ? kv.get(`user:email:${cleanEmail}`, { type: 'json' }).catch(() => null) : Promise.resolve(null),
    googleId ? kv.get(`user:google:${googleId}`, { type: 'json' }).catch(() => null) : Promise.resolve(null),
    githubId ? kv.get(`user:github:${githubId}`, { type: 'json' }).catch(() => null) : Promise.resolve(null),
  ]);

  const sources = [canonicalUser, legacyGoogle, legacyGithub, legacyEmail].filter(Boolean);
  if (sources.length === 0) return null;

  const base = sources[0];
  const mergedReceiptsMap = new Map<string, any>();
  for (const src of sources) {
    if (Array.isArray(src.paymentReceipts)) {
      for (const r of src.paymentReceipts) {
        if (r?.paymentId && !mergedReceiptsMap.has(r.paymentId)) {
          mergedReceiptsMap.set(r.paymentId, r);
        }
      }
    }
  }

  return {
    ...base,
    id: canonicalUser?.id || base.id,
    purchasedCourses: mergeStringArrays(...sources.map((s) => s.purchasedCourses)),
    purchasedProjects: mergeStringArrays(...sources.map((s) => s.purchasedProjects)),
    earnedCertificateIds: mergeStringArrays(...sources.map((s) => s.earnedCertificateIds)),
    paymentReceipts: Array.from(mergedReceiptsMap.values()),
    hasPromoAccess: sources.some((s) => s.hasPromoAccess === true),
    serverExamXp: Math.max(0, ...sources.map((s) => Number(s.serverExamXp || 0))),
  };
}

/**
 * Persists the single canonical `user:id:<userId>` record and lightweight `idx:*` index keys.
 */
export async function saveCanonicalUser(
  env: Env,
  user: any,
  sessionToken?: string | null
): Promise<void> {
  if (!env?.DEVFORGE_KV || !user?.id) return;
  const kv = env.DEVFORGE_KV;
  const writes: Promise<void>[] = [
    kv.put(`user:id:${user.id}`, JSON.stringify(user)),
  ];

  if (user.email) {
    const cleanEmail = String(user.email).trim().toLowerCase();
    writes.push(kv.put(`idx:email:${cleanEmail}`, String(user.id)));
  }
  if (user.googleId) {
    writes.push(kv.put(`idx:google:${String(user.googleId).trim()}`, String(user.id)));
  }
  if (user.githubId) {
    writes.push(kv.put(`idx:github:${String(user.githubId).trim()}`, String(user.id)));
  }
  if (sessionToken) {
    writes.push(
      kv.put(`session:${sessionToken}`, JSON.stringify(user), {
        expirationTtl: 60 * 60 * 24 * 30,
      })
    );
  }

  await Promise.all(writes);
}

export async function getAuthenticatedSession(
  request: Request,
  env: Env
): Promise<{ authenticated: boolean; token?: string; user?: any; isSuperAdmin?: boolean; error?: string }> {
  if (!env || !env.DEVFORGE_KV) {
    return { authenticated: false, error: 'Database service unavailable' };
  }

  const token = extractSessionToken(request);
  if (!token) {
    return { authenticated: false, error: 'Authentication required. Please sign in.' };
  }

  const sessionUser = await env.DEVFORGE_KV.get(`session:${token}`, { type: 'json' }).catch(() => null);
  if (!sessionUser || !sessionUser.id) {
    return { authenticated: false, error: 'Session invalid or expired. Please sign in again.' };
  }

  // Hydrate latest canonical user record so promo/purchase/role updates apply immediately
  const canonical = await resolveCanonicalUser(env, {
    userId: sessionUser.id,
    email: sessionUser.email,
    googleId: sessionUser.googleId,
    githubId: sessionUser.githubId,
  });
  const user = canonical || sessionUser;

  const cleanEmail = String(user.email || '').trim().toLowerCase();
  const isWhitelisted = await isEmailWhitelistedAdmin(cleanEmail, env);
  const isSuperAdmin = user.role === 'admin' && isWhitelisted;

  return { authenticated: true, token, user, isSuperAdmin };
}

export async function verifyAdminSession(
  request: Request,
  env: Env
): Promise<{ authorized: boolean; user?: any; error?: string }> {
  const session = await getAuthenticatedSession(request, env);
  if (!session.authenticated || !session.user) {
    return { authorized: false, error: session.error || 'Missing authentication credentials. SuperAdmin session required.' };
  }

  if (session.isSuperAdmin) {
    return { authorized: true, user: session.user };
  }

  return { authorized: false, user: session.user, error: 'Access denied: caller is not an authorized SuperAdmin.' };
}
