import { Env } from './_auth';
import { PYTHON_EXAM_BANK } from './_examBankPython';
import { SQL_EXAM_BANK } from './_examBankSql';
import { JAVASCRIPT_EXAM_BANK } from './_examBankJs';
import { TYPESCRIPT_EXAM_BANK } from './_examBankTs';
import { DSA_EXAM_BANK } from './_examBankDsa';
import { REACT_EXAM_BANK } from './_examBankReact';
import { NODE_EXAM_BANK } from './_examBankNode';
import { JAVA_EXAM_BANK } from './_examBankJava';
import {
  ExamBankOverrides,
  QuizQuestion,
  SanitizedExamQuestion,
  ServerExamStatus,
} from './_examBankTypes';

export const EXAM_TRACK_IDS = [
  'python',
  'sql',
  'javascript',
  'typescript',
  'dsa',
  'react',
  'nodejs',
  'java',
] as const;

export type ExamTrackId = (typeof EXAM_TRACK_IDS)[number];

export interface ExamTrackDomainRule {
  name: string;
  fullCount: number;
  warmupCount: number;
}

export interface ExamTrackConfig {
  id: ExamTrackId;
  label: string;
  officialTitle: string;
  idPrefix: string;
  codeLanguage: string;
  seedBank: QuizQuestion[];
  domains: ExamTrackDomainRule[];
}

export const EXAM_TRACK_CONFIG: Record<ExamTrackId, ExamTrackConfig> = {
  python: {
    id: 'python',
    label: 'Python',
    officialTitle: 'Python Core & Modern Engineering',
    idPrefix: 'py',
    codeLanguage: 'python',
    seedBank: PYTHON_EXAM_BANK,
    domains: [
      { name: 'Syntax, Types & Operators', fullCount: 5, warmupCount: 1 },
      { name: 'Control Flow, Loops & Conditionals', fullCount: 5, warmupCount: 1 },
      { name: 'Functions, Scope, Lambdas & Recursion', fullCount: 5, warmupCount: 1 },
      { name: 'Data Structures, Comprehensions & Slicing', fullCount: 5, warmupCount: 2 },
    ],
  },
  sql: {
    id: 'sql',
    label: 'SQL',
    officialTitle: 'SQL Database Systems & Data Modeling',
    idPrefix: 'sql',
    codeLanguage: 'sql',
    seedBank: SQL_EXAM_BANK,
    domains: [
      { name: 'Foundations, DDL/DML & Filtering', fullCount: 6, warmupCount: 2 },
      { name: 'Aggregations, GROUP BY & Analytical Clauses', fullCount: 7, warmupCount: 2 },
      { name: 'Multi-Table JOINs, Subqueries & Set Operations', fullCount: 7, warmupCount: 1 },
    ],
  },
  javascript: {
    id: 'javascript',
    label: 'JavaScript',
    officialTitle: 'JavaScript Mastery & Asynchronous Architecture',
    idPrefix: 'js',
    codeLanguage: 'javascript',
    seedBank: JAVASCRIPT_EXAM_BANK,
    domains: [
      { name: 'Core Syntax, Scope, Closures & Types', fullCount: 6, warmupCount: 2 },
      { name: 'Arrays, Objects, OOP & Modern Data Structures', fullCount: 7, warmupCount: 2 },
      { name: 'Asynchronous JavaScript, Event Loop & Engineering Architecture', fullCount: 7, warmupCount: 1 },
    ],
  },
  typescript: {
    id: 'typescript',
    label: 'TypeScript',
    officialTitle: 'TypeScript Engineering & Type-Level Design',
    idPrefix: 'ts',
    codeLanguage: 'typescript',
    seedBank: TYPESCRIPT_EXAM_BANK,
    domains: [
      { name: 'Core Type System, Interfaces & Narrowing', fullCount: 6, warmupCount: 2 },
      { name: 'Generics, Constraints, Keyof & Utility Types', fullCount: 7, warmupCount: 2 },
      { name: 'Type-Level Programming, OOP & Enterprise Patterns', fullCount: 7, warmupCount: 1 },
    ],
  },
  dsa: {
    id: 'dsa',
    label: 'DSA',
    officialTitle: 'Data Structures & Algorithms Mastery',
    idPrefix: 'dsa',
    codeLanguage: 'javascript',
    seedBank: DSA_EXAM_BANK,
    domains: [
      { name: 'Complexity, Arrays, Two Pointers & Sliding Window', fullCount: 6, warmupCount: 2 },
      { name: 'Linked Lists, Stacks, Queues, Trees & Heaps', fullCount: 7, warmupCount: 2 },
      { name: 'Backtracking, Graphs & Dynamic Programming', fullCount: 7, warmupCount: 1 },
    ],
  },
  react: {
    id: 'react',
    label: 'React',
    officialTitle: 'React 19 Frontend Systems & Architecture',
    idPrefix: 'react',
    codeLanguage: 'typescript',
    seedBank: REACT_EXAM_BANK,
    domains: [
      { name: 'JSX, Props, State & Reconciliation', fullCount: 6, warmupCount: 2 },
      { name: 'Effects, Refs, Context & Reducers', fullCount: 7, warmupCount: 2 },
      { name: 'Performance, Custom Hooks & React 19 Architecture', fullCount: 7, warmupCount: 1 },
    ],
  },
  nodejs: {
    id: 'nodejs',
    label: 'Node.js',
    officialTitle: 'Node.js Backend & Distributed Systems Engineering',
    idPrefix: 'node',
    codeLanguage: 'javascript',
    seedBank: NODE_EXAM_BANK,
    domains: [
      { name: 'Node.js Runtime, Events, Buffers & Streams', fullCount: 6, warmupCount: 2 },
      { name: 'HTTP Servers, Express.js & File System APIs', fullCount: 7, warmupCount: 2 },
      { name: 'Concurrency, Databases, Caching & Production Security', fullCount: 7, warmupCount: 1 },
    ],
  },
  java: {
    id: 'java',
    label: 'Java',
    officialTitle: 'Java Enterprise & JVM Concurrency Architecture',
    idPrefix: 'java',
    codeLanguage: 'java',
    seedBank: JAVA_EXAM_BANK,
    domains: [
      { name: 'Core Java, JVM Memory, OOP, Records & Exceptions', fullCount: 6, warmupCount: 2 },
      { name: 'Collections Framework, Generics & Functional Streams', fullCount: 7, warmupCount: 2 },
      { name: 'Concurrency, Virtual Threads & Enterprise Spring Architecture', fullCount: 7, warmupCount: 1 },
    ],
  },
};

export const MAX_EXAM_ATTEMPTS = 3;
export const COOLDOWN_HOURS = 6;
export const RETAKE_PASS_HOURS = 72;

export function isValidExamTrack(trackId: string): trackId is ExamTrackId {
  return Object.prototype.hasOwnProperty.call(EXAM_TRACK_CONFIG, trackId);
}

export function getExamTrackMeta(trackId: ExamTrackId): ExamTrackConfig {
  return EXAM_TRACK_CONFIG[trackId];
}

function getSeedBank(trackId: ExamTrackId): QuizQuestion[] {
  return EXAM_TRACK_CONFIG[trackId].seedBank;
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
  const meta = getExamTrackMeta(trackId);
  const configuredDomains = meta.domains;
  const domainNames = new Set(configuredDomains.map((d) => d.name));

  let selectedQuestions: QuizQuestion[] = [];
  for (const rule of configuredDomains) {
    const bucket = pool.filter((q) => q.domain === rule.name);
    const take = isWarmupMock ? rule.warmupCount : rule.fullCount;
    selectedQuestions.push(...shuffleArray(bucket).slice(0, take));
  }

  // Include newly added custom-domain questions if admin added any
  const other = pool.filter((q) => !q.domain || !domainNames.has(q.domain));
  if (!isWarmupMock && other.length > 0 && selectedQuestions.length > 0) {
    const extra = shuffleArray(other).slice(0, Math.min(2, other.length));
    selectedQuestions = shuffleArray([
      ...extra,
      ...selectedQuestions.slice(0, Math.max(0, 20 - extra.length)),
    ]);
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

  return {
    questions: sanitizedQuestions,
    answerKey,
    timeLimitSeconds: isWarmupMock ? 180 : 1500,
    title: isWarmupMock
      ? `${meta.label} Warm-Up Mock Test`
      : `${meta.label} Official Certification Exam`,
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

export function evaluateExamEligibility(
  status: ServerExamStatus,
  isAdminBypass = false
): {
  canStart: boolean;
  reason: 'ready' | 'needs_payment' | 'cooldown_active' | 'max_attempts_reached';
  isUnlimitedAdmin?: boolean;
  remainingCooldownSeconds?: number;
  remainingPassSeconds?: number;
  currentAttemptNumber: number;
  bestScore: number | null;
  bestGrade: string | null;
} {
  if (isAdminBypass) {
    return {
      canStart: true,
      reason: 'ready',
      isUnlimitedAdmin: true,
      currentAttemptNumber: (status.attemptsCount || 0) + 1,
      bestScore: status.bestScore,
      bestGrade: status.bestGrade,
    };
  }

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
