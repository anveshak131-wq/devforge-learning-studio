import { Env } from './_auth';
import { PYTHON_EXAM_BANK } from './_examBankPython';
import { SQL_EXAM_BANK } from './_examBankSql';
import {
  ExamBankOverrides,
  QuizQuestion,
  SanitizedExamQuestion,
  ServerExamStatus,
} from './_examBankTypes';

export type ExamTrackId = 'python' | 'sql';

export const MAX_EXAM_ATTEMPTS = 3;
export const COOLDOWN_HOURS = 6;
export const RETAKE_PASS_HOURS = 72;

export function isValidExamTrack(trackId: string): trackId is ExamTrackId {
  return trackId === 'python' || trackId === 'sql';
}

function getSeedBank(trackId: ExamTrackId): QuizQuestion[] {
  return trackId === 'python' ? PYTHON_EXAM_BANK : SQL_EXAM_BANK;
}

function getOverridesKey(trackId: ExamTrackId): string {
  return `exam_bank_overrides_v1:${trackId}`;
}

export async function getExamBankOverrides(
  env: Env,
  trackId: ExamTrackId
): Promise<ExamBankOverrides> {
  if (!env?.DEVFORGE_KV) {
    return { added: [], updated: {}, deleted: [] };
  }
  const raw = await env.DEVFORGE_KV.get(getOverridesKey(trackId), { type: 'json' }).catch(() => null);
  return {
    added: Array.isArray(raw?.added) ? raw.added : [],
    updated: raw?.updated && typeof raw.updated === 'object' ? raw.updated : {},
    deleted: Array.isArray(raw?.deleted) ? raw.deleted : [],
  };
}

export async function saveExamBankOverrides(
  env: Env,
  trackId: ExamTrackId,
  overrides: ExamBankOverrides
): Promise<void> {
  if (!env?.DEVFORGE_KV) return;
  await env.DEVFORGE_KV.put(getOverridesKey(trackId), JSON.stringify(overrides));
}

export async function getMergedExamBank(
  env: Env,
  trackId: ExamTrackId
): Promise<QuizQuestion[]> {
  const seed = getSeedBank(trackId);
  const overrides = await getExamBankOverrides(env, trackId);
  const deletedSet = new Set(overrides.deleted);

  const mergedSeed = seed
    .filter((q) => !deletedSet.has(q.id))
    .map((q) => (overrides.updated[q.id] ? { ...q, ...overrides.updated[q.id], id: q.id, trackId } : q));

  const addedFiltered = overrides.added
    .filter((q) => q && q.id && !deletedSet.has(q.id))
    .map((q) => (overrides.updated[q.id] ? { ...q, ...overrides.updated[q.id], id: q.id, trackId } : { ...q, trackId }));

  return [...addedFiltered, ...mergedSeed];
}

export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  const randomBytes = new Uint32Array(arr.length);
  crypto.getRandomValues(randomBytes);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomBytes[i] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface GeneratedExamPayload {
  questions: SanitizedExamQuestion[];
  answerKey: Record<string, { correctOptionIndex: number; domain: string }>;
  timeLimitSeconds: number;
  title: string;
  subtitle: string;
}

export function buildDynamicExamFromPool(
  pool: QuizQuestion[],
  trackId: ExamTrackId,
  isWarmupMock: boolean
): GeneratedExamPayload {
  let selectedQuestions: QuizQuestion[] = [];

  if (trackId === 'python') {
    const d1 = pool.filter((q) => q.domain === 'Syntax, Types & Operators');
    const d2 = pool.filter((q) => q.domain === 'Control Flow, Loops & Conditionals');
    const d3 = pool.filter((q) => q.domain === 'Functions, Scope, Lambdas & Recursion');
    const d4 = pool.filter((q) => q.domain === 'Data Structures, Comprehensions & Slicing');
    const other = pool.filter(
      (q) =>
        q.domain !== 'Syntax, Types & Operators' &&
        q.domain !== 'Control Flow, Loops & Conditionals' &&
        q.domain !== 'Functions, Scope, Lambdas & Recursion' &&
        q.domain !== 'Data Structures, Comprehensions & Slicing'
    );

    if (isWarmupMock) {
      selectedQuestions = [
        ...shuffleArray(d1).slice(0, 1),
        ...shuffleArray(d2).slice(0, 1),
        ...shuffleArray(d3).slice(0, 1),
        ...shuffleArray(d4).slice(0, 2),
      ];
    } else {
      selectedQuestions = [
        ...shuffleArray(d1).slice(0, 5),
        ...shuffleArray(d2).slice(0, 5),
        ...shuffleArray(d3).slice(0, 5),
        ...shuffleArray(d4).slice(0, 5),
      ];
      // Include newly added custom-domain questions if admin added any
      if (other.length > 0 && selectedQuestions.length > 0) {
        const extra = shuffleArray(other).slice(0, Math.min(2, other.length));
        selectedQuestions = shuffleArray([
          ...extra,
          ...selectedQuestions.slice(0, Math.max(0, 20 - extra.length)),
        ]);
      }
    }
  } else {
    const d1 = pool.filter((q) => q.domain === 'Foundations, DDL/DML & Filtering');
    const d2 = pool.filter((q) => q.domain === 'Aggregations, GROUP BY & Analytical Clauses');
    const d3 = pool.filter((q) => q.domain === 'Multi-Table JOINs, Subqueries & Set Operations');
    const other = pool.filter(
      (q) =>
        q.domain !== 'Foundations, DDL/DML & Filtering' &&
        q.domain !== 'Aggregations, GROUP BY & Analytical Clauses' &&
        q.domain !== 'Multi-Table JOINs, Subqueries & Set Operations'
    );

    if (isWarmupMock) {
      selectedQuestions = [
        ...shuffleArray(d1).slice(0, 2),
        ...shuffleArray(d2).slice(0, 2),
        ...shuffleArray(d3).slice(0, 1),
      ];
    } else {
      selectedQuestions = [
        ...shuffleArray(d1).slice(0, 6),
        ...shuffleArray(d2).slice(0, 7),
        ...shuffleArray(d3).slice(0, 7),
      ];
      if (other.length > 0 && selectedQuestions.length > 0) {
        const extra = shuffleArray(other).slice(0, Math.min(2, other.length));
        selectedQuestions = shuffleArray([
          ...extra,
          ...selectedQuestions.slice(0, Math.max(0, 20 - extra.length)),
        ]);
      }
    }
  }

  // Fallback fill if a domain had fewer items due to admin edits
  const targetCount = isWarmupMock ? 5 : 20;
  if (selectedQuestions.length < targetCount) {
    const pickedIds = new Set(selectedQuestions.map((q) => q.id));
    const remaining = shuffleArray(pool.filter((q) => !pickedIds.has(q.id)));
    selectedQuestions = [
      ...selectedQuestions,
      ...remaining.slice(0, targetCount - selectedQuestions.length),
    ];
  }

  selectedQuestions = shuffleArray(selectedQuestions);

  const sanitizedQuestions: SanitizedExamQuestion[] = [];
  const answerKey: Record<string, { correctOptionIndex: number; domain: string }> = {};

  selectedQuestions.forEach((q, idx) => {
    const safeOptions = Array.isArray(q.options) ? q.options : [];
    const safeCorrectIdx =
      typeof q.correctOptionIndex === 'number' &&
      q.correctOptionIndex >= 0 &&
      q.correctOptionIndex < safeOptions.length
        ? q.correctOptionIndex
        : 0;
    const correctOptionText = safeOptions[safeCorrectIdx];
    const shuffledOptions = shuffleArray(safeOptions);
    const newCorrectIndex = shuffledOptions.indexOf(correctOptionText);

    const dynamicId = `exam-${trackId}-${idx + 1}-${q.id}`;
    const domain = q.domain || q.skillCategory || 'Core Principles';

    sanitizedQuestions.push({
      id: dynamicId,
      trackId,
      type: q.type,
      prompt: q.prompt,
      codeSnippet: q.codeSnippet,
      codeLanguage: q.codeLanguage,
      options: shuffledOptions,
      skillCategory: q.skillCategory,
      domain,
      difficulty: q.difficulty,
    });

    answerKey[dynamicId] = {
      correctOptionIndex: newCorrectIndex,
      domain,
    };
  });

  const isPy = trackId === 'python';
  return {
    questions: sanitizedQuestions,
    answerKey,
    timeLimitSeconds: isWarmupMock ? 180 : 1500,
    title: isWarmupMock
      ? `${isPy ? 'Python' : 'SQL'} Warm-Up Mock Test`
      : `${isPy ? 'Python' : 'SQL'} Official Certification Exam`,
    subtitle: isWarmupMock
      ? '5 Sample Questions • 3 Minutes • Zero-stress interface practice'
      : '20 Proctored Questions • 25 Minutes • Passing Mark: 70%',
  };
}

export function getUserExamIdentityKey(user: any): string {
  const email = user?.email ? String(user.email).trim().toLowerCase() : '';
  return email || String(user?.id || 'anon');
}

export function getExamStatusKvKey(user: any, trackId: ExamTrackId): string {
  return `exam_status_v1:${getUserExamIdentityKey(user)}:${trackId}`;
}

export function createDefaultExamStatus(trackId: ExamTrackId): ServerExamStatus {
  return {
    trackId,
    attemptsCount: 0,
    maxAttempts: MAX_EXAM_ATTEMPTS,
    bestScore: null,
    bestGrade: null,
    lastAttemptAt: null,
    cooldownEndsAt: null,
    activeRetakePass: null,
    history: [],
  };
}

export async function loadServerExamStatus(
  env: Env,
  user: any,
  trackId: ExamTrackId
): Promise<ServerExamStatus> {
  const def = createDefaultExamStatus(trackId);
  if (!env?.DEVFORGE_KV || !user) return def;

  const stored = await env.DEVFORGE_KV.get(getExamStatusKvKey(user, trackId), { type: 'json' }).catch(
    () => null
  );
  const status: ServerExamStatus = stored
    ? { ...def, ...stored, trackId, maxAttempts: MAX_EXAM_ATTEMPTS }
    : def;

  // Hydrate unused retake pass from user profile if present and not already marked used on status
  if (user.activeRetakePass && !user.activeRetakePass.used) {
    const samePaymentUsed =
      status.activeRetakePass?.paymentId &&
      status.activeRetakePass.paymentId === user.activeRetakePass.paymentId &&
      status.activeRetakePass.used;
    if (!samePaymentUsed && (!status.activeRetakePass || status.activeRetakePass.used)) {
      status.activeRetakePass = user.activeRetakePass;
    }
  }

  return status;
}

export function evaluateExamEligibility(status: ServerExamStatus): {
  canStart: boolean;
  reason: 'ready' | 'needs_payment' | 'cooldown_active' | 'max_attempts_reached';
  remainingCooldownSeconds?: number;
  remainingPassSeconds?: number;
  currentAttemptNumber: number;
  bestScore: number | null;
  bestGrade: string | null;
} {
  const now = Date.now();

  if (status.attemptsCount >= MAX_EXAM_ATTEMPTS) {
    return {
      canStart: false,
      reason: 'max_attempts_reached',
      currentAttemptNumber: status.attemptsCount,
      bestScore: status.bestScore,
      bestGrade: status.bestGrade,
    };
  }

  if (status.cooldownEndsAt) {
    const cooldownTime = new Date(status.cooldownEndsAt).getTime();
    if (now < cooldownTime) {
      return {
        canStart: false,
        reason: 'cooldown_active',
        remainingCooldownSeconds: Math.ceil((cooldownTime - now) / 1000),
        currentAttemptNumber: status.attemptsCount + 1,
        bestScore: status.bestScore,
        bestGrade: status.bestGrade,
      };
    }
  }

  if (status.attemptsCount === 0) {
    return {
      canStart: true,
      reason: 'ready',
      currentAttemptNumber: 1,
      bestScore: status.bestScore,
      bestGrade: status.bestGrade,
    };
  }

  if (status.activeRetakePass && !status.activeRetakePass.used) {
    const passExpiresTime = new Date(status.activeRetakePass.expiresAt).getTime();
    if (now < passExpiresTime) {
      return {
        canStart: true,
        reason: 'ready',
        remainingPassSeconds: Math.ceil((passExpiresTime - now) / 1000),
        currentAttemptNumber: status.attemptsCount + 1,
        bestScore: status.bestScore,
        bestGrade: status.bestGrade,
      };
    }
  }

  return {
    canStart: false,
    reason: 'needs_payment',
    currentAttemptNumber: status.attemptsCount + 1,
    bestScore: status.bestScore,
    bestGrade: status.bestGrade,
  };
}

export async function signWithHmacSha256(secret: string, payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
