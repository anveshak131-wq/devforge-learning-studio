import { Env, verifyAdminSession } from '../_auth';
import {
  EXAM_TRACK_IDS,
  ExamTrackId,
  getExamBankOverrides,
  getExamTrackMeta,
  getMergedExamBank,
  isValidExamTrack,
  saveExamBankOverrides,
} from '../_examBank';
import { QuizQuestion, QuizQuestionType } from '../_examBankTypes';
import { checkRateLimit, createRateLimitResponse, getCorsHeaders } from '../_rateLimiter';

const JSON_RESPONSE = (data: any, status = 200, request?: Request) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...getCorsHeaders(request),
    },
  });

const VALID_TYPES: QuizQuestionType[] = [
  'output_prediction',
  'spot_the_bug',
  'fill_in_blank',
  'conceptual',
];

function sanitizeAdminQuestion(
  raw: any,
  trackId: ExamTrackId,
  fallbackId?: string
): { valid: true; question: QuizQuestion } | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Missing question payload.' };
  }

  const prompt = String(raw.prompt || '').trim();
  if (!prompt) {
    return { valid: false, error: 'Question prompt cannot be empty.' };
  }

  if (!Array.isArray(raw.options) || raw.options.length < 2) {
    return { valid: false, error: 'Question must include at least 2 options.' };
  }

  const options = raw.options.map((o: any) => String(o ?? '').trim());
  if (options.some((o: string) => !o)) {
    return { valid: false, error: 'All answer options must be non-empty.' };
  }

  const correctOptionIndex = Number(raw.correctOptionIndex);
  if (
    !Number.isInteger(correctOptionIndex) ||
    correctOptionIndex < 0 ||
    correctOptionIndex >= options.length
  ) {
    return { valid: false, error: 'Invalid correctOptionIndex for provided options.' };
  }

  const rawId = String(raw.id || fallbackId || '').trim();
  const meta = getExamTrackMeta(trackId);
  const id =
    rawId && /^[A-Za-z0-9_-]{2,64}$/.test(rawId)
      ? rawId
      : `${meta.idPrefix}-custom-${crypto.randomUUID().slice(0, 8)}`;

  const type: QuizQuestionType = VALID_TYPES.includes(raw.type) ? raw.type : 'conceptual';
  const difficulty =
    raw.difficulty === 'easy' || raw.difficulty === 'medium' || raw.difficulty === 'hard'
      ? raw.difficulty
      : 'medium';

  const question: QuizQuestion = {
    id,
    trackId,
    type,
    prompt,
    options,
    correctOptionIndex,
    explanation: String(raw.explanation || '').trim(),
    domain: String(raw.domain || 'Core Principles').trim(),
    difficulty,
    codeLanguage: raw.codeLanguage ? String(raw.codeLanguage).trim() : meta.codeLanguage,
    ...(raw.codeSnippet ? { codeSnippet: String(raw.codeSnippet) } : {}),
    ...(raw.skillCategory ? { skillCategory: String(raw.skillCategory).trim() } : {}),
  };

  return { valid: true, question };
}

export const onRequestOptions = async (context: { request: Request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(context?.request) });
};

/**
 * GET /api/admin/exam-bank?track=python|sql|all
 * Strict SuperAdmin-only endpoint returning full exam questions & answer keys.
 */
export const onRequestGet = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'admin_exam_bank_get',
      maxRequests: 30,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded.', request);
    }

    const auth = await verifyAdminSession(request, env);
    if (!auth.authorized) {
      return JSON_RESPONSE(
        { success: false, error: auth.error || 'Unauthorized: SuperAdmin access required.' },
        401,
        request
      );
    }

    const url = new URL(request.url);
    const track = (url.searchParams.get('track') || 'all').toLowerCase().trim();

    if (isValidExamTrack(track)) {
      const questions = await getMergedExamBank(env, track);
      return JSON_RESPONSE({ success: true, track, questions }, 200, request);
    }

    const pools = await Promise.all(
      EXAM_TRACK_IDS.map(async (tid) => [tid, await getMergedExamBank(env, tid)] as const)
    );
    return JSON_RESPONSE({ success: true, ...Object.fromEntries(pools) }, 200, request);
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to load exam bank.' },
      500,
      context?.request
    );
  }
};

/**
 * POST /api/admin/exam-bank
 * Strict SuperAdmin-only endpoint to add, update, or delete exam bank questions in Cloudflare KV.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'admin_exam_bank_post',
      maxRequests: 30,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Rate limit exceeded.', request);
    }

    const auth = await verifyAdminSession(request, env);
    if (!auth.authorized) {
      return JSON_RESPONSE(
        { success: false, error: auth.error || 'Unauthorized: SuperAdmin access required.' },
        401,
        request
      );
    }

    if (!env?.DEVFORGE_KV) {
      return JSON_RESPONSE({ success: false, error: 'Database service unavailable.' }, 500, request);
    }

    const body = (await request.json().catch(() => null)) as any;
    const action = String(body?.action || '').toLowerCase().trim();
    const trackId = String(body?.trackId || '').toLowerCase().trim();

    if (!isValidExamTrack(trackId)) {
      return JSON_RESPONSE(
        { success: false, error: `Invalid trackId "${trackId}". Supported tracks: ${EXAM_TRACK_IDS.join(', ')}.` },
        400,
        request
      );
    }

    const overrides = await getExamBankOverrides(env, trackId);

    if (action === 'delete') {
      const questionId = String(body?.questionId || '').trim();
      if (!questionId) {
        return JSON_RESPONSE({ success: false, error: 'Missing questionId.' }, 400, request);
      }

      overrides.added = overrides.added.filter((q) => q.id !== questionId);
      delete overrides.updated[questionId];
      if (!overrides.deleted.includes(questionId)) {
        overrides.deleted.push(questionId);
      }

      await saveExamBankOverrides(env, trackId, overrides);
      const questions = await getMergedExamBank(env, trackId);
      return JSON_RESPONSE(
        { success: true, trackId, questions, message: `Deleted question ${questionId}.` },
        200,
        request
      );
    }

    if (action === 'add' || action === 'update') {
      const checked = sanitizeAdminQuestion(body?.question, trackId);
      if (!checked.valid) {
        return JSON_RESPONSE({ success: false, error: (checked as { error: string }).error }, 400, request);
      }

      const q = checked.question;
      // Ensure deleted flag is cleared if re-adding
      overrides.deleted = overrides.deleted.filter((id) => id !== q.id);

      const addedIdx = overrides.added.findIndex((item) => item.id === q.id);
      const currentPool = await getMergedExamBank(env, trackId);
      const existsInPool = currentPool.some((item) => item.id === q.id);

      if (action === 'add' && !existsInPool) {
        overrides.added.unshift(q);
      } else if (addedIdx >= 0) {
        overrides.added[addedIdx] = q;
      } else if (existsInPool) {
        overrides.updated[q.id] = q;
      } else {
        overrides.added.unshift(q);
      }

      await saveExamBankOverrides(env, trackId, overrides);
      const questions = await getMergedExamBank(env, trackId);
      return JSON_RESPONSE(
        {
          success: true,
          trackId,
          question: q,
          questions,
          message: action === 'add' ? `Added question ${q.id} to ${trackId.toUpperCase()} bank.` : `Updated question ${q.id}.`,
        },
        200,
        request
      );
    }

    return JSON_RESPONSE(
      { success: false, error: 'Invalid action. Supported actions: add, update, delete.' },
      400,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to update exam bank.' },
      500,
      context?.request
    );
  }
};
