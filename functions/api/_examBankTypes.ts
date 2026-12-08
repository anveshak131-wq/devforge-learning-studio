export type QuizQuestionType =
  | 'output_prediction'
  | 'spot_the_bug'
  | 'fill_in_blank'
  | 'conceptual';

export interface QuizQuestion {
  id: string;
  trackId?: string;
  type: QuizQuestionType;
  prompt: string;
  codeSnippet?: string;
  codeLanguage?: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  skillCategory?: string;
  domain?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface SanitizedExamQuestion {
  id: string;
  trackId?: string;
  type: QuizQuestionType;
  prompt: string;
  codeSnippet?: string;
  codeLanguage?: string;
  options: string[];
  skillCategory?: string;
  domain?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface ExamBankOverrides {
  added: QuizQuestion[];
  updated: Record<string, QuizQuestion>;
  deleted: string[];
}

export interface ServerExamStatus {
  trackId: string;
  attemptsCount: number;
  maxAttempts: number;
  bestScore: number | null;
  bestGrade: string | null;
  lastAttemptAt: string | null;
  cooldownEndsAt: string | null;
  activeRetakePass: {
    purchasedAt: string;
    expiresAt: string;
    used: boolean;
    paymentId?: string;
  } | null;
  history: Array<{
    attemptNumber: number;
    scorePercent: number;
    grade: string;
    completedAt: string;
    focusViolations: number;
    integrityStatus: 'clean' | 'flagged';
  }>;
}
