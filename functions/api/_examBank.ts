import { Env } from './_auth';
import {
  QuizQuestion,
  QuizQuestionType,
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
  'html',
  'css',
  'python-ds',
  'cpp',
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
  domains: ExamTrackDomainRule[];
}

export const EXAM_TRACK_CONFIG: Record<ExamTrackId, ExamTrackConfig> = {
  python: {
    id: 'python',
    label: 'Python',
    officialTitle: 'Python Core & Modern Engineering',
    idPrefix: 'py',
    codeLanguage: 'python',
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
    domains: [
      { name: 'Core Java, JVM Memory, OOP, Records & Exceptions', fullCount: 6, warmupCount: 2 },
      { name: 'Collections Framework, Generics & Functional Streams', fullCount: 7, warmupCount: 2 },
      { name: 'Concurrency, Virtual Threads & Enterprise Spring Architecture', fullCount: 7, warmupCount: 1 },
    ],
  },
  html: {
    id: 'html',
    label: 'HTML5',
    officialTitle: 'HTML5 Semantics, Accessibility & Web Platform Architecture',
    idPrefix: 'html',
    codeLanguage: 'html',
    domains: [
      { name: 'Document Structure, Semantics & Navigation', fullCount: 6, warmupCount: 2 },
      { name: 'Forms, Tables, Multimedia & Modern HTML APIs', fullCount: 7, warmupCount: 2 },
      { name: 'Accessibility (a11y), ARIA & Technical SEO Architecture', fullCount: 7, warmupCount: 1 },
    ],
  },
  css: {
    id: 'css',
    label: 'CSS3',
    officialTitle: 'CSS3 Cascade, Flexbox/Grid & Modern Layout Architecture',
    idPrefix: 'css',
    codeLanguage: 'css',
    domains: [
      { name: 'Selectors, Specificity, Cascade & Box Model', fullCount: 6, warmupCount: 2 },
      { name: 'Flexbox, CSS Grid & Responsive Layout Systems', fullCount: 7, warmupCount: 2 },
      { name: 'Animations, Custom Properties & Modern CSS Architecture', fullCount: 7, warmupCount: 1 },
    ],
  },
  'python-ds': {
    id: 'python-ds',
    label: 'Python Data Science',
    officialTitle: 'Python Data Science, NumPy, Pandas & Scikit-Learn Systems',
    idPrefix: 'pyds',
    codeLanguage: 'python',
    domains: [
      { name: 'NumPy Arrays, Broadcasting & Vectorized Computation', fullCount: 6, warmupCount: 2 },
      { name: 'Pandas DataFrames, Cleaning, GroupBy & Time Series', fullCount: 7, warmupCount: 2 },
      { name: 'Visualization, Feature Engineering & Scikit-Learn Pipelines', fullCount: 7, warmupCount: 1 },
    ],
  },
  cpp: {
    id: 'cpp',
    label: 'C++',
    officialTitle: 'Modern C++20 Systems, Memory Safety & Concurrency',
    idPrefix: 'cpp',
    codeLanguage: 'cpp',
    domains: [
      { name: 'Memory Model, Pointers, References & RAII Ownership', fullCount: 6, warmupCount: 2 },
      { name: 'Templates, C++20 Concepts, Move Semantics & OOP', fullCount: 7, warmupCount: 2 },
      { name: 'STL Containers, Algorithms, Ranges & Concurrency', fullCount: 7, warmupCount: 1 },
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

interface D1ExamQuestionRow {
  id: string;
  track_id: string;
  domain: string;
  seq_idx: number;
  type: string;
  difficulty: string;
  prompt: string;
  code_snippet: string | null;
  code_language: string | null;
  options_json: string;
  correct_option_index: number;
  explanation: string;
  skill_category: string | null;
}

const VALID_TYPES = new Set<QuizQuestionType>([
  'output_prediction',
  'spot_the_bug',
  'fill_in_blank',
  'conceptual',
]);

function rowToQuizQuestion(row: D1ExamQuestionRow): QuizQuestion {
  let options: string[] = [];
  try {
    const parsed = JSON.parse(row.options_json || '[]');
    if (Array.isArray(parsed)) {
      options = parsed.map((o) => String(o ?? ''));
    }
  } catch {
    options = [];
  }

  const type: QuizQuestionType = VALID_TYPES.has(row.type as QuizQuestionType)
    ? (row.type as QuizQuestionType)
    : 'conceptual';
  const difficulty =
    row.difficulty === 'easy' || row.difficulty === 'medium' || row.difficulty === 'hard'
      ? row.difficulty
      : 'medium';

  return {
    id: row.id,
    trackId: row.track_id,
    type,
    domain: row.domain,
    difficulty,
    prompt: row.prompt,
    ...(row.code_snippet ? { codeSnippet: row.code_snippet } : {}),
    ...(row.code_language ? { codeLanguage: row.code_language } : {}),
    options,
    correctOptionIndex: Number(row.correct_option_index ?? 0),
    explanation: row.explanation || '',
    ...(row.skill_category ? { skillCategory: row.skill_category } : {}),
  };
}

/**
 * Fetch per-track row counts using a single D1 aggregation query (~1 row read per track).
 */
export async function getTrackQuestionCountsFromD1(env: Env): Promise<Record<string, number>> {
  if (!env?.EXAM_DB) return {};
  const res = await env.EXAM_DB.prepare(
    'SELECT track_id, COUNT(*) AS cnt FROM exam_questions GROUP BY track_id'
  ).all<{ track_id: string; cnt: number }>();
  const counts: Record<string, number> = {};
  for (const row of res.results || []) {
    counts[row.track_id] = Number(row.cnt || 0);
  }
  return counts;
}

/**
 * Fetch all questions for ONE track (used only by SuperAdmin Exam Studio).
 */
export async function getTrackQuestionsFromD1(
  env: Env,
  trackId: ExamTrackId
): Promise<QuizQuestion[]> {
  if (!env?.EXAM_DB) return [];
  const res = await env.EXAM_DB.prepare(
    'SELECT id, track_id, domain, seq_idx, type, difficulty, prompt, code_snippet, code_language, options_json, correct_option_index, explanation, skill_category FROM exam_questions WHERE track_id = ? ORDER BY domain ASC, seq_idx ASC, id ASC'
  )
    .bind(trackId)
    .all<D1ExamQuestionRow>();
  return (res.results || []).map(rowToQuizQuestion);
}

/**
 * Admin helper: upsert a question directly into D1, assigning a dense domain seq_idx for new inserts.
 */
export async function upsertQuestionInD1(
  env: Env,
  trackId: ExamTrackId,
  q: QuizQuestion
): Promise<void> {
  if (!env?.EXAM_DB) {
    throw new Error('EXAM_DB binding is unavailable.');
  }
  const domain = String(q.domain || 'Core Principles').trim();
  const existing = await env.EXAM_DB.prepare(
    'SELECT id, seq_idx, domain FROM exam_questions WHERE id = ? AND track_id = ?'
  )
    .bind(q.id, trackId)
    .first<{ id: string; seq_idx: number; domain: string }>();

  let seqIdx = existing && existing.domain === domain ? Number(existing.seq_idx) : -1;
  if (seqIdx < 0) {
    const maxRow = await env.EXAM_DB.prepare(
      'SELECT COALESCE(MAX(seq_idx), -1) AS max_seq FROM exam_questions WHERE track_id = ? AND domain = ?'
    )
      .bind(trackId, domain)
      .first<{ max_seq: number }>();
    seqIdx = Number(maxRow?.max_seq ?? -1) + 1;
  }

  if (existing) {
    await env.EXAM_DB.prepare(
      `UPDATE exam_questions
       SET domain = ?, seq_idx = ?, type = ?, difficulty = ?, prompt = ?, code_snippet = ?,
           code_language = ?, options_json = ?, correct_option_index = ?, explanation = ?,
           skill_category = ?, source = 'admin', updated_at = datetime('now')
       WHERE id = ? AND track_id = ?`
    )
      .bind(
        domain,
        seqIdx,
        q.type,
        q.difficulty || 'medium',
        q.prompt,
        q.codeSnippet ?? null,
        q.codeLanguage ?? null,
        JSON.stringify(q.options),
        q.correctOptionIndex,
        q.explanation || '',
        q.skillCategory ?? null,
        q.id,
        trackId
      )
      .run();
  } else {
    await env.EXAM_DB.prepare(
      `INSERT INTO exam_questions (
         id, track_id, domain, seq_idx, type, difficulty, prompt, code_snippet,
         code_language, options_json, correct_option_index, explanation, skill_category, source
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'admin')`
    )
      .bind(
        q.id,
        trackId,
        domain,
        seqIdx,
        q.type,
        q.difficulty || 'medium',
        q.prompt,
        q.codeSnippet ?? null,
        q.codeLanguage ?? null,
        JSON.stringify(q.options),
        q.correctOptionIndex,
        q.explanation || '',
        q.skillCategory ?? null
      )
      .run();
  }
}

/**
 * Admin helper: delete a question directly from D1.
 */
export async function deleteQuestionFromD1(
  env: Env,
  trackId: ExamTrackId,
  questionId: string
): Promise<void> {
  if (!env?.EXAM_DB) {
    throw new Error('EXAM_DB binding is unavailable.');
  }
  await env.EXAM_DB.prepare('DELETE FROM exam_questions WHERE track_id = ? AND id = ?')
    .bind(trackId, questionId)
    .run();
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

function pickRandomUniqueIndices(maxInclusive: number, count: number): number[] {
  const total = maxInclusive + 1;
  if (total <= 0 || count <= 0) return [];
  const take = Math.min(total, count);
  // If requested sample is close to total pool size, shuffle full index array directly
  if (take * 2 >= total) {
    return shuffleArray(Array.from({ length: total }, (_, i) => i)).slice(0, take);
  }
  const chosen = new Set<number>();
  const buf = new Uint32Array(1);
  while (chosen.size < take) {
    crypto.getRandomValues(buf);
    chosen.add(buf[0] % total);
  }
  return Array.from(chosen);
}

export interface GeneratedExamPayload {
  questions: SanitizedExamQuestion[];
  answerKey: Record<string, { correctOptionIndex: number; domain: string }>;
  timeLimitSeconds: number;
  title: string;
  subtitle: string;
}

function finalizeExamPayload(
  selectedQuestions: QuizQuestion[],
  trackId: ExamTrackId,
  isWarmupMock: boolean
): GeneratedExamPayload {
  const meta = getExamTrackMeta(trackId);
  const shuffledSelection = shuffleArray(selectedQuestions);

  const sanitizedQuestions: SanitizedExamQuestion[] = [];
  const answerKey: Record<string, { correctOptionIndex: number; domain: string }> = {};

  shuffledSelection.forEach((q, idx) => {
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
    timeLimitSeconds: isWarmupMock ? 180 : 720,
    title: isWarmupMock
      ? `${meta.label} Warm-Up Mock Test`
      : `${meta.label} Official Certification Exam`,
    subtitle: isWarmupMock
      ? '5 Sample Questions • 3 Minutes • Zero-stress interface practice'
      : '20 Proctored Questions • 12 Minutes • Passing Mark: 70%',
  };
}

/**
 * Low-memory Cloudflare D1 exam sampler (~12 KB RAM per exam vs parsing full question banks).
 * Uses indexed (track_id, domain, seq_idx) point lookups rather than ORDER BY RANDOM().
 */
export async function buildDynamicExamFromD1(
  env: Env,
  trackId: ExamTrackId,
  isWarmupMock: boolean
): Promise<GeneratedExamPayload> {
  if (!env?.EXAM_DB) {
    throw new Error('EXAM_DB binding is missing or unavailable.');
  }

  const meta = getExamTrackMeta(trackId);
  const configuredDomains = meta.domains;
  const domainNames = new Set(configuredDomains.map((d) => d.name));

  // Fetch per-domain counts and max seq_idx for this track
  const domainMetaRes = await env.EXAM_DB.prepare(
    'SELECT domain, COUNT(*) AS cnt, MAX(seq_idx) AS max_seq FROM exam_questions WHERE track_id = ? GROUP BY domain'
  )
    .bind(trackId)
    .all<{ domain: string; cnt: number; max_seq: number }>();

  const domainMetaMap = new Map<string, { cnt: number; maxSeq: number }>();
  for (const row of domainMetaRes.results || []) {
    domainMetaMap.set(row.domain, { cnt: Number(row.cnt || 0), maxSeq: Number(row.max_seq ?? -1) });
  }

  let selectedQuestions: QuizQuestion[] = [];
  const pickedIds = new Set<string>();

  for (const rule of configuredDomains) {
    const take = isWarmupMock ? rule.warmupCount : rule.fullCount;
    const stats = domainMetaMap.get(rule.name);
    if (!stats || stats.cnt <= 0 || take <= 0) continue;

    // Sample slightly more seq_idx values than needed in case admin deletes left sparse gaps (stay well <= 25 SQL params)
    const sampleSize = Math.min(stats.maxSeq + 1, Math.min(25, Math.max(take * 2, take + 4)));
    const candidateSeqs = pickRandomUniqueIndices(stats.maxSeq, sampleSize);

    let rows: D1ExamQuestionRow[] = [];
    if (candidateSeqs.length > 0) {
      const placeholders = candidateSeqs.map(() => '?').join(', ');
      const res = await env.EXAM_DB.prepare(
        `SELECT id, track_id, domain, seq_idx, type, difficulty, prompt, code_snippet, code_language, options_json, correct_option_index, explanation, skill_category
         FROM exam_questions
         WHERE track_id = ? AND domain = ? AND seq_idx IN (${placeholders})`
      )
        .bind(trackId, rule.name, ...candidateSeqs)
        .all<D1ExamQuestionRow>();
      rows = shuffleArray(res.results || []).slice(0, take);
    }

    // Fallback if gaps reduced count below requested domain quota
    if (rows.length < Math.min(take, stats.cnt)) {
      const existingInBucket = new Set(rows.map((r) => r.id));
      const idRes = await env.EXAM_DB.prepare(
        'SELECT id FROM exam_questions WHERE track_id = ? AND domain = ?'
      )
        .bind(trackId, rule.name)
        .all<{ id: string }>();
      const missingIds = shuffleArray(
        (idRes.results || []).map((r) => r.id).filter((id) => !existingInBucket.has(id))
      ).slice(0, take - rows.length);

      if (missingIds.length > 0) {
        const placeholders = missingIds.map(() => '?').join(', ');
        const extraRes = await env.EXAM_DB.prepare(
          `SELECT id, track_id, domain, seq_idx, type, difficulty, prompt, code_snippet, code_language, options_json, correct_option_index, explanation, skill_category
           FROM exam_questions WHERE id IN (${placeholders})`
        )
          .bind(...missingIds)
          .all<D1ExamQuestionRow>();
        rows.push(...(extraRes.results || []));
      }
    }

    for (const r of rows) {
      if (!pickedIds.has(r.id)) {
        pickedIds.add(r.id);
        selectedQuestions.push(rowToQuizQuestion(r));
      }
    }
  }

  // Include newly added custom-domain questions if admin created any
  const customDomainIds: string[] = [];
  for (const [dom] of domainMetaMap.entries()) {
    if (!domainNames.has(dom)) {
      const res = await env.EXAM_DB.prepare(
        'SELECT id FROM exam_questions WHERE track_id = ? AND domain = ?'
      )
        .bind(trackId, dom)
        .all<{ id: string }>();
      for (const row of res.results || []) customDomainIds.push(row.id);
    }
  }

  if (!isWarmupMock && customDomainIds.length > 0 && selectedQuestions.length > 0) {
    const pickedCustomIds = shuffleArray(customDomainIds).slice(0, Math.min(2, customDomainIds.length));
    const placeholders = pickedCustomIds.map(() => '?').join(', ');
    const customRes = await env.EXAM_DB.prepare(
      `SELECT id, track_id, domain, seq_idx, type, difficulty, prompt, code_snippet, code_language, options_json, correct_option_index, explanation, skill_category
       FROM exam_questions WHERE id IN (${placeholders})`
    )
      .bind(...pickedCustomIds)
      .all<D1ExamQuestionRow>();
    const extraQuestions = (customRes.results || []).map(rowToQuizQuestion);
    selectedQuestions = shuffleArray([
      ...extraQuestions,
      ...selectedQuestions.slice(0, Math.max(0, 20 - extraQuestions.length)),
    ]);
  }

  // Final fill if any configured domain had fewer questions than expected
  const targetCount = isWarmupMock ? 5 : 20;
  if (selectedQuestions.length < targetCount) {
    const allIdsRes = await env.EXAM_DB.prepare(
      'SELECT id FROM exam_questions WHERE track_id = ?'
    )
      .bind(trackId)
      .all<{ id: string }>();
    const remainingIds = shuffleArray(
      (allIdsRes.results || []).map((r) => r.id).filter((id) => !pickedIds.has(id))
    ).slice(0, targetCount - selectedQuestions.length);

    if (remainingIds.length > 0) {
      const placeholders = remainingIds.map(() => '?').join(', ');
      const remRes = await env.EXAM_DB.prepare(
        `SELECT id, track_id, domain, seq_idx, type, difficulty, prompt, code_snippet, code_language, options_json, correct_option_index, explanation, skill_category
         FROM exam_questions WHERE id IN (${placeholders})`
      )
        .bind(...remainingIds)
        .all<D1ExamQuestionRow>();
      for (const r of remRes.results || []) {
        selectedQuestions.push(rowToQuizQuestion(r));
      }
    }
  }

  if (selectedQuestions.length === 0) {
    throw new Error(`No exam questions available in D1 for track "${trackId}".`);
  }

  return finalizeExamPayload(selectedQuestions, trackId, isWarmupMock);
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

  const other = pool.filter((q) => !q.domain || !domainNames.has(q.domain));
  if (!isWarmupMock && other.length > 0 && selectedQuestions.length > 0) {
    const extra = shuffleArray(other).slice(0, Math.min(2, other.length));
    selectedQuestions = shuffleArray([
      ...extra,
      ...selectedQuestions.slice(0, Math.max(0, 20 - extra.length)),
    ]);
  }

  const targetCount = isWarmupMock ? 5 : 20;
  if (selectedQuestions.length < targetCount) {
    const pickedIds = new Set(selectedQuestions.map((q) => q.id));
    const remaining = shuffleArray(pool.filter((q) => !pickedIds.has(q.id)));
    selectedQuestions = [
      ...selectedQuestions,
      ...remaining.slice(0, targetCount - selectedQuestions.length),
    ];
  }

  return finalizeExamPayload(selectedQuestions, trackId, isWarmupMock);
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
