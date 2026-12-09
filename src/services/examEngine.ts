import {
  QuizQuestion,
  QuizAttemptResult,
  TrackExamStatus,
  RetakePass,
  CandidateTranscript,
} from '../types/quiz';
import { AuthService } from './authService';
import { ProgressStorage } from './progressStorage';

const EXAM_STATUS_KEY = 'devforge_exam_status_v2';
export const MAX_EXAM_ATTEMPTS = 3;
export const RETAKE_FEE_INR = 49;

export const SECURED_EXAM_TRACK_IDS = [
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

export type SecuredExamTrackId = (typeof SECURED_EXAM_TRACK_IDS)[number];

export interface ExamEligibility {
  canStart: boolean;
  reason: 'ready' | 'needs_payment' | 'cooldown_active' | 'max_attempts_reached';
  isUnlimitedAdmin?: boolean;
  remainingCooldownSeconds?: number;
  remainingPassSeconds?: number;
  currentAttemptNumber: number;
  bestScore: number | null;
  bestGrade: string | null;
}

export class ExamEngine {
  static isSecuredExamTrack(trackId: string): trackId is SecuredExamTrackId {
    return (SECURED_EXAM_TRACK_IDS as readonly string[]).includes(String(trackId || '').toLowerCase().trim());
  }

  /**
   * Fetch authoritative exam status & eligibility from Cloudflare Edge KV.
   */
  static async fetchServerStatus(
    trackId: string
  ): Promise<{
    authenticated: boolean;
    status: TrackExamStatus;
    eligibility: ExamEligibility;
  }> {
    try {
      const res = await fetch(`/api/exams/status?track=${encodeURIComponent(trackId)}`, {
        method: 'GET',
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.status) {
          this.saveTrackStatusCache(trackId, data.status);
          return {
            authenticated: Boolean(data.authenticated),
            status: data.status,
            eligibility: data.eligibility || this.evaluateStatus(data.status),
          };
        }
      }
    } catch (err) {
      console.warn('Could not fetch server exam status:', err);
    }

    const fallback = this.getTrackExamStatus(trackId);
    return {
      authenticated: Boolean(AuthService.getCurrentUser()),
      status: fallback,
      eligibility: this.evaluateStatus(fallback),
    };
  }

  /**
   * Request a server-generated proctored exam (or warm-up mock).
   * Question banks and answer keys stay strictly on the server and are never sent to the browser.
   */
  static async startServerExam(
    trackId: string,
    isWarmupMock = false
  ): Promise<{
    success: boolean;
    examSessionId?: string;
    questions?: QuizQuestion[];
    timeLimitSeconds?: number;
    title?: string;
    subtitle?: string;
    error?: string;
    requiresAuth?: boolean;
    requiresPurchase?: boolean;
  }> {
    try {
      const res = await fetch('/api/exams/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ trackId, isWarmupMock }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || 'Unable to start exam session.',
          requiresAuth: Boolean(data.requiresAuth || res.status === 401),
          requiresPurchase: Boolean(data.requiresPurchase),
        };
      }

      return {
        success: true,
        examSessionId: data.examSessionId,
        questions: data.questions || [],
        timeLimitSeconds: data.timeLimitSeconds || (isWarmupMock ? 180 : 720),
        title: data.title,
        subtitle: data.subtitle,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || 'Network error starting exam session.',
      };
    }
  }

  /**
   * Persist focus/fullscreen strike immediately on the server KV exam session.
   */
  static async recordServerStrike(
    examSessionId: string,
    reason: string
  ): Promise<{ serverFocusViolations?: number; flagged?: boolean }> {
    try {
      const res = await fetch('/api/exams/strike', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        keepalive: true,
        body: JSON.stringify({ examSessionId, reason }),
      });
      if (!res.ok) return {};
      const data = await res.json().catch(() => ({}));
      return {
        serverFocusViolations: data.serverFocusViolations,
        flagged: data.flagged,
      };
    } catch {
      return {};
    }
  }

  /**
   * Submit answers to the server for authoritative grading and persistence in KV.
   */
  static async submitServerExam(params: {
    examSessionId: string;
    trackId: string;
    userAnswers: Record<string, number>;
    focusViolations: number;
    candidateName: string;
    isWarmupMock?: boolean;
  }): Promise<{
    success: boolean;
    result?: QuizAttemptResult;
    transcript?: CandidateTranscript;
    error?: string;
  }> {
    try {
      const res = await fetch('/api/exams/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          examSessionId: params.examSessionId,
          userAnswers: params.userAnswers,
          focusViolations: params.focusViolations,
          candidateName: params.candidateName,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || 'Server rejected exam submission.',
        };
      }

      if (data.status && !params.isWarmupMock) {
        this.saveTrackStatusCache(params.trackId, data.status);
      }

      if (data.result?.passed && !params.isWarmupMock) {
        const xp =
          data.result.scorePercent >= 90 ? 500 : data.result.scorePercent >= 80 ? 350 : 250;
        ProgressStorage.addXp(xp);
        AuthService.attachExamScoreToCertificate(
          params.trackId,
          data.status?.bestScore ?? data.result.scorePercent
        );
      }

      return {
        success: true,
        result: data.result,
        transcript: data.transcript,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || 'Network error submitting exam.',
      };
    }
  }

  private static saveTrackStatusCache(trackId: string, status: TrackExamStatus) {
    const all = this.getAllStatuses();
    all[trackId] = status;
    try {
      localStorage.setItem(EXAM_STATUS_KEY, JSON.stringify(all));
    } catch {}
  }

  /**
   * Get all cached exam statuses from localStorage
   */
  static getAllStatuses(): Record<string, TrackExamStatus> {
    try {
      const raw = localStorage.getItem(EXAM_STATUS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  /**
   * Get cached exam status for a specific track
   */
  static getTrackExamStatus(trackId: string): TrackExamStatus {
    const all = this.getAllStatuses();
    const currentUser = AuthService.getCurrentUser();
    const userExamStatus = currentUser?.examStatus?.[trackId];

    if (all[trackId]) {
      if (userExamStatus && (userExamStatus.attemptsCount || 0) > (all[trackId].attemptsCount || 0)) {
        all[trackId] = userExamStatus;
      }
      if (currentUser?.activeRetakePass && !all[trackId].activeRetakePass) {
        all[trackId].activeRetakePass = currentUser.activeRetakePass;
      }
      return all[trackId];
    }

    if (userExamStatus) {
      return userExamStatus;
    }

    return {
      trackId,
      attemptsCount: 0,
      maxAttempts: MAX_EXAM_ATTEMPTS,
      bestScore: null,
      bestGrade: null,
      lastAttemptAt: null,
      cooldownEndsAt: null,
      activeRetakePass: currentUser?.activeRetakePass || null,
      history: [],
    };
  }

  static evaluateStatus(
    status: TrackExamStatus,
    isAdmin = AuthService.isAuthorizedAdmin()
  ): ExamEligibility {
    if (isAdmin) {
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

  /**
   * Check eligibility from cached status
   */
  static checkEligibility(trackId: string): ExamEligibility {
    return this.evaluateStatus(this.getTrackExamStatus(trackId));
  }

  /**
   * Cache a paid ₹49 re-examination pass locally right after server payment confirmation
   */
  static activateRetakePass(trackId: string, paymentId?: string): RetakePass {
    const all = this.getAllStatuses();
    const current = this.getTrackExamStatus(trackId);

    const now = new Date();
    const expires = new Date(now.getTime() + 72 * 60 * 60 * 1000);

    const pass: RetakePass = {
      purchasedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      used: false,
      paymentId: paymentId || `pay_retake_${Date.now()}`,
    };

    current.activeRetakePass = pass;
    all[trackId] = current;

    try {
      localStorage.setItem(EXAM_STATUS_KEY, JSON.stringify(all));
    } catch {}

    return pass;
  }
}
