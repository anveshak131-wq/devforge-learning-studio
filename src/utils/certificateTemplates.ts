import { Certificate, CertificateType } from '../types/auth';

export interface CertificateThemeConfig {
  type: CertificateType;
  label: string;
  shortBadge: string;
  diplomaTitle: string;
  achievementLine: string;
  competenciesHeading: string;
  boardSubtitle: string;
  borderClass: string;
  accentTextClass: string;
  titleGradientClass: string;
  nameBorderClass: string;
  trackTitleClass: string;
  dotColorHex: string;
  badgeClass: string;
  cardBorderClass: string;
  cardBgClass: string;
}

export const CERTIFICATE_THEMES: Record<CertificateType, CertificateThemeConfig> = {
  course: {
    type: 'course',
    label: 'Verified Course Certificate',
    shortBadge: 'Course Mastery',
    diplomaTitle: 'Certificate of Professional Mastery',
    achievementLine:
      'For demonstrating technical proficiency and successfully passing all automated curriculum milestones in:',
    competenciesHeading: 'Verified Technical Competencies',
    boardSubtitle: 'Curriculum & Verification Board',
    borderClass: 'border-amber-500/60',
    accentTextClass: 'text-amber-400 print:text-amber-700',
    titleGradientClass: 'from-amber-200 via-amber-400 to-yellow-200',
    nameBorderClass: 'border-amber-500/40',
    trackTitleClass: 'text-amber-300 print:text-amber-800',
    dotColorHex: '#f59e0b',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    cardBorderClass: 'border-amber-500/40',
    cardBgClass: 'from-slate-900 via-slate-900/90 to-amber-950/20',
  },
  project: {
    type: 'project',
    label: 'Verified Guided Project Certificate',
    shortBadge: 'Capstone Project',
    diplomaTitle: 'Certificate of Capstone Project Engineering',
    achievementLine:
      'For architecting, implementing, and passing all production engineering milestones in:',
    competenciesHeading: 'Engineering Deliverables & Stack Verified',
    boardSubtitle: 'Applied Engineering Review Board',
    borderClass: 'border-cyan-500/60',
    accentTextClass: 'text-cyan-400 print:text-cyan-700',
    titleGradientClass: 'from-cyan-200 via-sky-400 to-indigo-300',
    nameBorderClass: 'border-cyan-500/40',
    trackTitleClass: 'text-cyan-300 print:text-cyan-800',
    dotColorHex: '#06b6d4',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    cardBorderClass: 'border-cyan-500/40',
    cardBgClass: 'from-slate-900 via-slate-900/90 to-cyan-950/25',
  },
  bughunter: {
    type: 'bughunter',
    label: 'Verified Production Debugger Certificate',
    shortBadge: 'Production Debugger',
    diplomaTitle: 'Certified Production Debugger',
    achievementLine:
      'For diagnosing root causes and resolving critical production incident PR simulations in:',
    competenciesHeading: 'Incident Categories & Root Causes Resolved',
    boardSubtitle: 'Reliability & Security Review Board',
    borderClass: 'border-emerald-500/60',
    accentTextClass: 'text-emerald-400 print:text-emerald-700',
    titleGradientClass: 'from-emerald-200 via-teal-400 to-rose-300',
    nameBorderClass: 'border-emerald-500/40',
    trackTitleClass: 'text-emerald-300 print:text-emerald-800',
    dotColorHex: '#10b981',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    cardBorderClass: 'border-emerald-500/40',
    cardBgClass: 'from-slate-900 via-slate-900/90 to-emerald-950/25',
  },
};

export function getCertificateTheme(certType?: CertificateType): CertificateThemeConfig {
  if (certType === 'project' || certType === 'bughunter' || certType === 'course') {
    return CERTIFICATE_THEMES[certType];
  }
  return CERTIFICATE_THEMES.course;
}

export function buildSampleReferenceCertificate(params: {
  certificateType: CertificateType;
  itemId?: string;
  itemTitle?: string;
  language?: any;
  skills?: string[];
  grade?: 'Distinction' | 'High Honors' | 'Honors';
  recipientName?: string;
}): Certificate {
  const grade = params.grade || 'Distinction';
  const score =
    params.certificateType === 'course'
      ? grade === 'Distinction'
        ? 94
        : grade === 'High Honors'
        ? 84
        : 74
      : undefined;

  if (params.certificateType === 'project') {
    return {
      id: 'cert_sample_prj_preview',
      credentialId: 'DF-PRJ-2026-SAMPLE',
      certificateType: 'project',
      userId: 'sample_preview_only',
      userName: params.recipientName || 'Aarav Sharma (Sample)',
      trackId: params.itemId || 'project-python-expense-tracker',
      trackTitle: params.itemTitle || 'CLI Expense & Budget Tracker',
      language: params.language || 'python',
      issuedAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      grade,
      skillsVerified: params.skills || [
        'ExpenseTracker Architecture',
        'Category Aggregations',
        'Budget Threshold Alerts',
        'Unit Test Suite Passing',
      ],
      verificationHash: 'df_v_sample_preview_not_in_kv',
      issuer: 'DevForge Academy of Software Engineering',
    };
  }

  if (params.certificateType === 'bughunter') {
    return {
      id: 'cert_sample_bug_preview',
      credentialId: 'DF-BUG-2026-SAMPLE',
      certificateType: 'bughunter',
      userId: 'sample_preview_only',
      userName: params.recipientName || 'Aarav Sharma (Sample)',
      trackId: 'bughunter-arena',
      trackTitle: params.itemTitle || 'BugHunter Production PR Debugging Arena (6/6 Incidents)',
      language: 'typescript',
      issuedAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      grade,
      skillsVerified: params.skills || [
        'Floating-Point Precision Fix',
        'Python Mutable Default State',
        'Pagination Off-By-One',
        'Async Promise Error Handling',
        'React Stale Closure',
        'Immutable Deep Clone',
      ],
      verificationHash: 'df_v_sample_preview_not_in_kv',
      issuer: 'DevForge Academy of Software Engineering',
    };
  }

  return {
    id: 'cert_sample_crs_preview',
    credentialId: 'DF-PY-2026-SAMPLE',
    certificateType: 'course',
    userId: 'sample_preview_only',
    userName: params.recipientName || 'Aarav Sharma (Sample)',
    trackId: params.itemId || 'python',
    trackTitle: params.itemTitle || 'Python: Beginner to Pro (150 Topics)',
    language: params.language || 'python',
    issuedAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    grade,
    examScore: score,
    skillsVerified: params.skills || [
      'Syntax & Variables',
      'Control Flow & Loops',
      'Functions & Closures',
      'Data Structures & OOP',
      'File I/O & Async Python',
    ],
    verificationHash: 'df_v_sample_preview_not_in_kv',
    issuer: 'DevForge Academy of Software Engineering',
  };
}
