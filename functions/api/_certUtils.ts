import { Env, saveCanonicalUser } from './_auth';
import { signWithHmacSha256 } from './_examBank';

export type CertificateType = 'course' | 'project' | 'bughunter';

export const CERT_AUDIT_KV_KEY = 'devforge_admin_cert_audit_v1';

export function normalizeCertificateType(raw: any): CertificateType {
  if (raw === 'project' || raw === 'bughunter' || raw === 'course') return raw;
  return 'course';
}

export function getCertSigningSecret(env: Env): string {
  return (
    env.CERT_SIGNING_SECRET ||
    env.GITHUB_CLIENT_SECRET ||
    'devforge_server_signing_secret'
  );
}

export function buildCredentialId(certType: CertificateType, itemId: string): string {
  const year = new Date().getFullYear();
  const randomPart = crypto.randomUUID().replace(/-/g, '').substring(0, 6).toUpperCase();
  if (certType === 'project') {
    return `DF-PRJ-${year}-${randomPart}`;
  }
  if (certType === 'bughunter') {
    return `DF-BUG-${year}-${randomPart}`;
  }
  const langPrefix = itemId.replace(/[^a-z0-9]/gi, '').substring(0, 2).toUpperCase() || 'CR';
  return `DF-${langPrefix}-${year}-${randomPart}`;
}

export async function computeCertificateHash(
  env: Env,
  params: {
    credentialId: string;
    certificateType: CertificateType;
    userId: string;
    trackId: string;
    examScore?: number;
    grade: string;
    issuedAt: string;
  }
): Promise<string> {
  const secret = getCertSigningSecret(env);
  const payload = `${params.credentialId}|${params.certificateType}|${params.userId}|${params.trackId}|${params.examScore ?? 'PASS'}|${params.grade}|${params.issuedAt}`;
  const hex = (await signWithHmacSha256(secret, payload)).substring(0, 24);
  return `df_v_${hex}`;
}

export async function verifyCertificateSignature(env: Env, cert: any): Promise<boolean> {
  if (!cert || !cert.verificationHash || !cert.credentialId || !cert.userId) return false;
  const secret = getCertSigningSecret(env);
  const certType = normalizeCertificateType(cert.certificateType);
  const cleanTrack = String(cert.trackId || '').toLowerCase().trim();
  const grade = cert.grade || 'Honors';
  const issuedAt = cert.issuedAt || '';
  const scoreToken = cert.examScore ?? 'PASS';

  // Primary typed signature payload
  const typedPayload = `${cert.credentialId}|${certType}|${cert.userId}|${cleanTrack}|${scoreToken}|${grade}|${issuedAt}`;
  const expectedTyped = `df_v_${(await signWithHmacSha256(secret, typedPayload)).substring(0, 24)}`;
  if (cert.verificationHash === expectedTyped) return true;

  // Backward-compatible legacy course payload (issued before certificateType was included in HMAC)
  const legacyPayload = `${cert.credentialId}|${cert.userId}|${cleanTrack}|${scoreToken}|${grade}|${issuedAt}`;
  const expectedLegacy = `df_v_${(await signWithHmacSha256(secret, legacyPayload)).substring(0, 24)}`;
  return cert.verificationHash === expectedLegacy;
}

export async function loadUserCertificatesFromKv(env: Env, user: any): Promise<any[]> {
  if (!env?.DEVFORGE_KV || !user) return [];
  const ids: string[] = Array.isArray(user.earnedCertificateIds) ? user.earnedCertificateIds : [];
  if (ids.length === 0) return [];
  const uniqueIds = Array.from(new Set(ids.map((id) => String(id).trim()).filter(Boolean)));

  const loaded = await Promise.all(
    uniqueIds.map(async (id) => {
      let cert = await env.DEVFORGE_KV!.get(`certificate:${id.toUpperCase()}`, { type: 'json' }).catch(() => null);
      if (!cert) {
        cert = await env.DEVFORGE_KV!.get(`certificate:${id}`, { type: 'json' }).catch(() => null);
      }
      return cert;
    })
  );

  // Deduplicate by credentialId in case both cert.id and credentialId are in earnedCertificateIds
  const byCred = new Map<string, any>();
  for (const c of loaded) {
    if (c && c.credentialId && !byCred.has(c.credentialId)) {
      byCred.set(c.credentialId, c);
    }
  }
  return Array.from(byCred.values());
}

export async function appendCertAuditLog(env: Env, entry: Record<string, any>): Promise<void> {
  if (!env?.DEVFORGE_KV) return;
  const existing = (await env.DEVFORGE_KV.get(CERT_AUDIT_KV_KEY, { type: 'json' }).catch(() => [])) || [];
  const list = Array.isArray(existing) ? existing : [];
  const next = [
    {
      id: `caud_${crypto.randomUUID().replace(/-/g, '').substring(0, 10)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    },
    ...list,
  ].slice(0, 200);
  await env.DEVFORGE_KV.put(CERT_AUDIT_KV_KEY, JSON.stringify(next));
}

export async function issueSignedCertificateToUser(
  env: Env,
  params: {
    targetUser: any;
    sessionToken?: string | null;
    certificateType: CertificateType;
    trackId: string;
    trackTitle: string;
    language: string;
    skillsVerified: string[];
    examScore?: number;
    issuedByAdmin?: string;
    issuanceReason?: string;
    revokePrevious?: boolean;
  }
): Promise<{ certificate: any; reusedExisting?: boolean }> {
  if (!env.DEVFORGE_KV) throw new Error('DEVFORGE_KV is not available.');

  const cleanTrackId = String(params.trackId).toLowerCase().trim();
  const certType = params.certificateType;
  const existingCerts = await loadUserCertificatesFromKv(env, params.targetUser);

  const activeMatching = existingCerts.find(
    (c) =>
      !c.revoked &&
      normalizeCertificateType(c.certificateType) === certType &&
      String(c.trackId || '').toLowerCase().trim() === cleanTrackId
  );

  if (activeMatching && !params.revokePrevious) {
    return { certificate: activeMatching, reusedExisting: true };
  }

  const writes: Promise<void>[] = [];

  if (activeMatching && params.revokePrevious) {
    const revokedRecord = {
      ...activeMatching,
      revoked: true,
      revokedAt: new Date().toISOString(),
      revokedReason: params.issuanceReason || 'Superseded by re-issued certificate',
      revokedByAdmin: params.issuedByAdmin,
    };
    writes.push(env.DEVFORGE_KV.put(`certificate:${activeMatching.credentialId}`, JSON.stringify(revokedRecord)));
    if (activeMatching.id) {
      writes.push(env.DEVFORGE_KV.put(`certificate:${activeMatching.id}`, JSON.stringify(revokedRecord)));
    }
    if (env.EXAM_DB) {
      writes.push(
        env.EXAM_DB.prepare(
          `UPDATE certificates SET revoked = 1, revoked_reason = ?, revoked_by = ?, revoked_at = ? WHERE credential_id = ?`
        )
          .bind(
            revokedRecord.revokedReason,
            params.issuedByAdmin || 'admin',
            revokedRecord.revokedAt,
            activeMatching.credentialId
          )
          .run()
          .then(() => undefined)
          .catch(() => undefined)
      );
    }
  }

  const scoreNum = typeof params.examScore === 'number' && !Number.isNaN(params.examScore)
    ? Math.round(params.examScore)
    : undefined;

  const grade: 'Distinction' | 'High Honors' | 'Honors' =
    scoreNum !== undefined && scoreNum >= 90
      ? 'Distinction'
      : scoreNum !== undefined && scoreNum >= 80
      ? 'High Honors'
      : 'Honors';

  const credentialId = buildCredentialId(certType, cleanTrackId);
  const issuedAt = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const verificationHash = await computeCertificateHash(env, {
    credentialId,
    certificateType: certType,
    userId: params.targetUser.id,
    trackId: cleanTrackId,
    examScore: scoreNum,
    grade,
    issuedAt,
  });

  const certificate: Record<string, any> = {
    id: 'cert_' + crypto.randomUUID().replace(/-/g, '').substring(0, 8),
    credentialId,
    certificateType: certType,
    userId: params.targetUser.id,
    userName: params.targetUser.fullName || params.targetUser.email.split('@')[0],
    trackId: cleanTrackId,
    trackTitle: params.trackTitle,
    language: params.language || cleanTrackId,
    skillsVerified: Array.isArray(params.skillsVerified) ? params.skillsVerified : [],
    examScore: scoreNum,
    grade,
    issuedAt,
    registeredAt: new Date().toISOString(),
    verificationHash,
    issuer: 'DevForge Academy of Software Engineering',
  };

  if (params.issuedByAdmin) certificate.issuedByAdmin = params.issuedByAdmin;
  if (params.issuanceReason) certificate.issuanceReason = params.issuanceReason;

  writes.push(env.DEVFORGE_KV.put(`certificate:${credentialId}`, JSON.stringify(certificate)));
  writes.push(env.DEVFORGE_KV.put(`certificate:${certificate.id}`, JSON.stringify(certificate)));
  if (env.EXAM_DB) {
    writes.push(
      env.EXAM_DB.prepare(
        `INSERT OR REPLACE INTO certificates (
           credential_id, id, certificate_type, user_id, user_name,
           track_id, track_title, language, exam_score, grade,
           skills_json, verification_hash, issued_at, revoked
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
      )
        .bind(
          credentialId,
          certificate.id,
          certType,
          String(params.targetUser.id),
          String(certificate.userName),
          cleanTrackId,
          String(params.trackTitle),
          String(certificate.language),
          scoreNum ?? null,
          grade,
          JSON.stringify(certificate.skillsVerified || []),
          verificationHash,
          issuedAt
        )
        .run()
        .then(() => undefined)
        .catch(() => undefined)
    );
  }

  params.targetUser.earnedCertificateIds = Array.isArray(params.targetUser.earnedCertificateIds)
    ? params.targetUser.earnedCertificateIds
    : [];
  if (!params.targetUser.earnedCertificateIds.includes(credentialId)) {
    params.targetUser.earnedCertificateIds.push(credentialId);
  }
  writes.push(saveCanonicalUser(env, params.targetUser, params.sessionToken));

  await Promise.all(writes);
  return { certificate, reusedExisting: false };
}
