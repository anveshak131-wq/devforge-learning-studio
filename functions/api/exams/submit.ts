import { getAuthenticatedSession, Env } from '../_auth';
import { dbEnsureUser, hmacSha256Hex } from '../_commerce';
import {
  evaluateExamEligibility,
  getExamStatusKvKey,
  getExamTrackMeta,
  isValidExamTrack,
  loadServerExamStatus,
} from '../_examBank';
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
  return new Response(null, { status: 204, headers: getCorsHeaders(context?.request) });
};

/**
 * POST /api/exams/submit
 * Grades an active exam session strictly on the server and records the verified result in KV.
 */
export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const { request, env } = context;

    const rateLimit = checkRateLimit(request, {
      keyPrefix: 'exams_submit_post',
      maxRequests: 20,
      windowSeconds: 300,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit, 'Too many exam submissions.', request);
    }

    if (!env?.DEVFORGE_KV) {
      return JSON_RESPONSE({ success: false, error: 'Database service unavailable.' }, 500, request);
    }

    const body = (await request.json().catch(() => null)) as any;
    const examSessionId = String(body?.examSessionId || '').trim();
    const userAnswers = body?.userAnswers && typeof body.userAnswers === 'object' ? body.userAnswers : {};
    const clientFocusViolations = Math.max(0, Math.floor(Number(body?.focusViolations || 0) || 0));
    const candidateNameInput = String(body?.candidateName || '').trim();

    if (!examSessionId || !/^exs_[a-f0-9-]+$/i.test(examSessionId)) {
      return JSON_RESPONSE({ success: false, error: 'Invalid or missing examSessionId.' }, 400, request);
    }

    const examSession = await env.DEVFORGE_KV.get(`exam_session:${examSessionId}`, { type: 'json' }).catch(
      () => null
    );
    if (!examSession || !examSession.answerKey) {
      return JSON_RESPONSE(
        { success: false, error: 'Exam session expired or not found.' },
        404,
        request
      );
    }

    if (examSession.submittedAt) {
      return JSON_RESPONSE(
        { success: false, error: 'This exam session has already been submitted.' },
        409,
        request
      );
    }

    const session = await getAuthenticatedSession(request, env);
    const callerUserId = session.authenticated && session.user ? String(session.user.id) : 'guest';

    if (!examSession.isWarmupMock && (!session.authenticated || !session.user)) {
      return JSON_RESPONSE({ success: false, error: 'Authentication required to submit official exam.' }, 401, request);
    }

    if (examSession.userId !== callerUserId) {
      return JSON_RESPONSE(
        { success: false, error: 'Security Alert: Exam session belongs to a different user.' },
        403,
        request
      );
    }

    const nowMs = Date.now();
    if (nowMs > Number(examSession.expiresAtMs || 0)) {
      return JSON_RESPONSE(
        { success: false, error: 'Exam submission window has expired.' },
        400,
        request
      );
    }

    // Mark session submitted immediately to prevent replay
    examSession.submittedAt = new Date(nowMs).toISOString();
    await env.DEVFORGE_KV.put(`exam_session:${examSessionId}`, JSON.stringify(examSession), {
      expirationTtl: 300,
    });

    const trackId = String(examSession.trackId);
    if (!isValidExamTrack(trackId)) {
      return JSON_RESPONSE({ success: false, error: 'Invalid exam track.' }, 400, request);
    }

    const answerKey: Record<string, { correctOptionIndex: number; domain: string }> = examSession.answerKey;
    const entries = Object.entries(answerKey);
    let correctCount = 0;
    const domainStats: Record<string, { correct: number; total: number }> = {};

    for (const [qId, meta] of entries) {
      const domain = meta.domain || 'Core Principles';
      if (!domainStats[domain]) {
        domainStats[domain] = { correct: 0, total: 0 };
      }
      domainStats[domain].total += 1;

      const userChoice = userAnswers[qId];
      if (typeof userChoice === 'number' && userChoice === meta.correctOptionIndex) {
        correctCount += 1;
        domainStats[domain].correct += 1;
      }
    }

    const totalQuestions = entries.length;
    const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    // Trust server-logged strikes as floor so tampering with client payload cannot clear violations
    const focusViolations = Math.max(
      Number(examSession.serverFocusViolations || 0),
      clientFocusViolations
    );
    const integrityStatus: 'clean' | 'flagged' = focusViolations >= 3 ? 'flagged' : 'clean';
    const passed = scorePercent >= 70 && integrityStatus === 'clean';

    let grade: 'Distinction' | 'High Honors' | 'Honors' | 'Needs Review' = 'Needs Review';
    if (integrityStatus === 'flagged') {
      grade = 'Needs Review';
    } else if (scorePercent >= 90) {
      grade = 'Distinction';
    } else if (scorePercent >= 80) {
      grade = 'High Honors';
    } else if (scorePercent >= 70) {
      grade = 'Honors';
    }

    const skillsBreakdown: Record<string, { correct: number; total: number; percent: number }> = {};
    for (const [domain, stats] of Object.entries(domainStats)) {
      skillsBreakdown[domain] = {
        correct: stats.correct,
        total: stats.total,
        percent: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
      };
    }

    const maxSeconds = Number(examSession.timeLimitSeconds || 720);
    const timeTakenSeconds = Math.max(
      1,
      Math.min(maxSeconds, Math.round((nowMs - Number(examSession.startedAtMs || nowMs)) / 1000))
    );

    const isWarmupMock = examSession.isWarmupMock === true;
    const attemptNumber = Number(examSession.attemptNumber || 0);

    const result = {
      quizId: isWarmupMock ? `${trackId}-warmup-mock` : `${trackId}-final-exam`,
      trackId,
      quizTitle: isWarmupMock
        ? `${trackId.toUpperCase()} Warm-Up Mock Test`
        : `${trackId.toUpperCase()} Official Certification Exam`,
      kind: 'final_exam' as const,
      completedAt: new Date(nowMs).toISOString(),
      score: correctCount,
      totalQuestions,
      scorePercent,
      passed,
      timeTakenSeconds,
      userAnswers,
      grade,
      skillsBreakdown,
      integrityStatus,
      focusViolations,
      attemptNumber,
      isWarmupMock,
    };

    let updatedStatus = null;
    let updatedEligibility = null;

    if (!isWarmupMock && session.authenticated && session.user) {
      const user = session.user;
      const status = await loadServerExamStatus(env, user, trackId);

      // Update highest score only when attempt is clean & higher than prior best
      const previousBest = status.bestScore ?? -1;
      if (integrityStatus === 'clean' && scorePercent >= previousBest) {
        status.bestScore = scorePercent;
        status.bestGrade = grade;
      } else if (status.bestScore === null) {
        status.bestScore = integrityStatus === 'clean' ? scorePercent : 0;
        status.bestGrade = integrityStatus === 'clean' ? grade : 'Needs Review';
      }

      status.history.push({
        attemptNumber: attemptNumber || status.attemptsCount,
        scorePercent,
        grade,
        completedAt: result.completedAt,
        focusViolations,
        integrityStatus,
      });

      const writes: Promise<void>[] = [
        env.DEVFORGE_KV.put(getExamStatusKvKey(user, trackId), JSON.stringify(status)),
      ];

      // Award server-side XP on passing attempt
      if (passed) {
        const xpAwarded = scorePercent >= 90 ? 100 : scorePercent >= 70 ? 75 : 50;
        user.serverExamXp = Number(user.serverExamXp || 0) + xpAwarded;
        if (session.token) {
          writes.push(
            env.DEVFORGE_KV.put(`session:${session.token}`, JSON.stringify(user), {
              expirationTtl: 60 * 60 * 24 * 30,
            })
          );
        }
        if (user.email) {
          writes.push(
            env.DEVFORGE_KV.put(`user:email:${String(user.email).trim().toLowerCase()}`, JSON.stringify(user))
          );
        }
        if (env.EXAM_DB) {
          writes.push(
            env.EXAM_DB.prepare(
              `INSERT OR IGNORE INTO xp_events (id, user_id, event_type, ref_id, xp_delta)
               VALUES (?, ?, 'exam_pass', ?, ?)`
            )
              .bind(
                'xpe_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
                String(user.id),
                `${trackId}:${attemptNumber || status.attemptsCount}`,
                xpAwarded
              )
              .run()
              .then(() => undefined)
              .catch(() => undefined)
          );
        }
      }

      if (env.EXAM_DB) {
        const attemptNum = attemptNumber || status.attemptsCount;
        const secret = env.CERT_SIGNING_SECRET || env.GITHUB_CLIENT_SECRET || 'devforge_exam_secret';
        const sigHash = (
          await hmacSha256Hex(
            secret,
            `${examSessionId}|${user.id}|${trackId}|${attemptNum}|${scorePercent}|${integrityStatus}|${result.completedAt}`
          )
        ).slice(0, 32);

        writes.push(
          dbEnsureUser(env, user).then(() =>
            env.EXAM_DB!.prepare(
              `INSERT OR REPLACE INTO exam_attempts (
                 id, exam_session_id, user_id, track_id, attempt_number,
                 score_percent, correct_count, total_questions, passed,
                 grade, time_taken_seconds, integrity_status, focus_violations,
                 signature_hash, completed_at
               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            )
              .bind(
                'exa_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12),
                examSessionId,
                String(user.id),
                trackId,
                attemptNum,
                scorePercent,
                correctCount,
                totalQuestions,
                passed ? 1 : 0,
                grade,
                timeTakenSeconds,
                integrityStatus,
                focusViolations,
                sigHash,
                result.completedAt
              )
              .run()
          ).then(() => undefined).catch(() => undefined)
        );
      }

      const isAdmin = Boolean(session.isSuperAdmin);
      if (isAdmin) {
        status.cooldownEndsAt = null;
      }

      await Promise.all(writes);
      updatedStatus = status;
      updatedEligibility = evaluateExamEligibility(status, isAdmin);
    }

    const user = session.user;
    const cleanName = user?.fullName || candidateNameInput || 'Candidate';
    const cleanEmail = user?.email || 'learner@devforge.academy';
    const serial = `DF-${trackId.toUpperCase().slice(0, 2)}-${new Date(nowMs).getFullYear()}-${crypto
      .randomUUID()
      .slice(0, 4)
      .toUpperCase()}`;

    const transcript = {
      candidateName: cleanName,
      candidateEmail: cleanEmail,
      serialNumber: serial,
      trackId,
      trackTitle: getExamTrackMeta(trackId).officialTitle,
      attemptNumber,
      completedAt: result.completedAt,
      scorePercent,
      grade,
      integrityStatus,
      focusViolations,
      domainBreakdown: Object.entries(skillsBreakdown).map(([domain, data]) => ({
        domain,
        correct: data.correct,
        total: data.total,
        percent: data.percent,
        status: data.percent >= 90 ? 'Mastered' : data.percent >= 70 ? 'Proficient' : 'Needs Review',
      })),
      verificationUrl: `${new URL(request.url).origin}/verify/${serial}`,
    };

    return JSON_RESPONSE(
      {
        success: true,
        result,
        transcript,
        status: updatedStatus,
        eligibility: updatedEligibility,
      },
      200,
      request
    );
  } catch (err: any) {
    return JSON_RESPONSE(
      { success: false, error: err?.message || 'Failed to grade exam.' },
      500,
      context?.request
    );
  }
};
