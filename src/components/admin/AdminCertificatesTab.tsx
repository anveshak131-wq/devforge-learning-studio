import React, { useState, useEffect } from 'react';
import {
  Award,
  Search,
  ShieldCheck,
  AlertTriangle,
  Copy,
  Check,
  Eye,
  Bug,
  Layers,
  BookOpen,
  XCircle,
  Sparkles,
  FileCode2,
  RefreshCw,
} from 'lucide-react';
import { Certificate, CertificateType } from '../../types/auth';
import { CourseStorageService } from '../../services/courseStorageService';
import { ALL_PROJECTS } from '../../data/projects';
import { ALL_BUG_CHALLENGES } from '../../data/bugChallenges';
import { AuthService } from '../../services/authService';
import { SECURED_EXAM_TRACK_IDS } from '../../services/examEngine';
import {
  buildSampleReferenceCertificate,
  getCertificateTheme,
} from '../../utils/certificateTemplates';
import { CertificateModal } from '../certificate/CertificateModal';

interface StudentLookupData {
  student: {
    id: string;
    email: string;
    fullName: string;
    provider?: string;
    role?: string;
    createdAt?: string;
    purchasedCourses: string[];
    purchasedProjects: string[];
    hasPromoAccess: boolean;
    promoNote?: string;
    paymentReceipts: any[];
    earnedCertificateIds: string[];
  };
  progress: {
    xp?: number;
    completedLessonIds?: string[];
    completedProjectIds?: string[];
    completedBugIds?: string[];
  } | null;
  exams: Record<string, any>;
  certificates: Certificate[];
  auditLogs: any[];
}

interface AdminCertificatesTabProps {
  onShowToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export const AdminCertificatesTab: React.FC<AdminCertificatesTabProps> = ({ onShowToast }) => {
  const tracks = CourseStorageService.getTracks();

  // Sample Reference Certificate State (UI-only, never stored in KV)
  const [sampleType, setSampleType] = useState<CertificateType>('course');
  const [sampleItemId, setSampleItemId] = useState<string>(tracks[0]?.id || 'python');
  const [sampleGrade, setSampleGrade] = useState<'Distinction' | 'High Honors' | 'Honors'>('Distinction');
  const [showSchemaPreview, setShowSchemaPreview] = useState(false);

  // Modal Preview State
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Real Student Lookup State
  const [searchQuery, setSearchQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [studentData, setStudentData] = useState<StudentLookupData | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Issue Form State
  const [issueType, setIssueType] = useState<CertificateType>('course');
  const [issueItemId, setIssueItemId] = useState<string>('python');
  const [recipientNameOverride, setRecipientNameOverride] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [revokePrevious, setRevokePrevious] = useState(false);
  const [issuing, setIssuing] = useState(false);

  // Global Cert Audit Logs
  const [globalAuditLogs, setGlobalAuditLogs] = useState<any[]>([]);

  const loadAuditLogs = async () => {
    try {
      const res = await fetch('/api/admin/students?audit=1', { credentials: 'include' });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setGlobalAuditLogs(Array.isArray(data.auditLogs) ? data.auditLogs : []);
      }
    } catch {}
  };

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const buildSampleForUI = (): Certificate => {
    if (sampleType === 'project') {
      const proj = ALL_PROJECTS.find((p) => p.id === sampleItemId) || ALL_PROJECTS[0];
      return buildSampleReferenceCertificate({
        certificateType: 'project',
        itemId: proj?.id,
        itemTitle: proj?.title,
        language: proj?.language,
        skills: proj?.skillsLearned || proj?.whatYouWillBuild,
        grade: sampleGrade,
      });
    }
    if (sampleType === 'bughunter') {
      return buildSampleReferenceCertificate({
        certificateType: 'bughunter',
        grade: sampleGrade,
      });
    }
    const track = tracks.find((t) => t.id === sampleItemId) || tracks[0];
    return buildSampleReferenceCertificate({
      certificateType: 'course',
      itemId: track?.id,
      itemTitle: track?.title,
      language: track?.language,
      skills: Array.from(new Set((track?.lessons || []).slice(0, 8).map((l) => l.category))),
      grade: sampleGrade,
    });
  };

  const currentSampleCert = buildSampleForUI();

  const resolveIssueItemMeta = () => {
    if (issueType === 'bughunter') {
      return {
        trackId: 'bughunter-arena',
        trackTitle: `BugHunter Production PR Debugging Arena (${ALL_BUG_CHALLENGES.length}/${ALL_BUG_CHALLENGES.length} Incidents)`,
        language: 'typescript' as const,
        skillsVerified: ALL_BUG_CHALLENGES.map((b) => b.category),
      };
    }
    if (issueType === 'project') {
      const proj = ALL_PROJECTS.find((p) => p.id === issueItemId) || ALL_PROJECTS[0];
      return {
        trackId: proj.id,
        trackTitle: proj.title,
        language: proj.language,
        skillsVerified: proj.skillsLearned || proj.whatYouWillBuild || [],
      };
    }
    const track = tracks.find((t) => t.id === issueItemId) || tracks[0];
    const skills = Array.from(new Set(track.lessons.map((l) => l.category))).slice(0, 10);
    return {
      trackId: track.id,
      trackTitle: track.title,
      language: track.language,
      skillsVerified: skills,
    };
  };

  const handleSearchStudent = async (e?: React.FormEvent, explicitQuery?: string) => {
    if (e) e.preventDefault();
    const q = (explicitQuery ?? searchQuery).trim();
    if (!q) return;

    setLookupLoading(true);
    setLookupError(null);
    try {
      const res = await fetch(`/api/admin/students?query=${encodeURIComponent(q)}`, {
        credentials: 'include',
        headers: { 'Cache-Control': 'no-cache' },
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setStudentData(null);
        setLookupError(data?.error || 'Student not found in Cloudflare KV.');
      } else {
        setStudentData(data);
        setRecipientNameOverride(data.student.fullName || '');
      }
    } catch {
      setLookupError('Network error looking up student in KV.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleCopyVerifyLink = (credentialId: string) => {
    const url = AuthService.getPublicVerificationUrl(credentialId);
    navigator.clipboard.writeText(url);
    setCopiedId(credentialId);
    setTimeout(() => setCopiedId(null), 2000);
    onShowToast(`Copied verification URL for ${credentialId}`, 'info');
  };

  const handleAdminIssue = async () => {
    if (!studentData?.student) return;
    const meta = resolveIssueItemMeta();

    setIssuing(true);
    try {
      const res = await fetch('/api/admin/certificates', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'issue',
          targetUserId: studentData.student.id,
          targetEmail: studentData.student.email,
          certificateType: issueType,
          trackId: meta.trackId,
          trackTitle: meta.trackTitle,
          language: meta.language,
          skillsVerified: meta.skillsVerified,
          recipientName: recipientNameOverride.trim() || undefined,
          overrideReason: overrideReason.trim() || undefined,
          revokePrevious,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        onShowToast(data?.error || 'Failed to issue certificate.', 'error');
        return;
      }

      onShowToast(data.message || 'Certificate issued cleanly.', 'success');
      setOverrideReason('');
      setRevokePrevious(false);
      await handleSearchStudent(undefined, studentData.student.email);
      await loadAuditLogs();
      if (data.certificate) {
        setPreviewCert(data.certificate);
        setIsPreviewOpen(true);
      }
    } catch {
      onShowToast('Network error while issuing certificate.', 'error');
    } finally {
      setIssuing(false);
    }
  };

  const handleRevoke = async (credentialId: string) => {
    const reason = window.prompt(
      `Enter revocation reason for credential ${credentialId}:`
    );
    if (!reason || !reason.trim()) return;

    try {
      const res = await fetch('/api/admin/certificates', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'revoke',
          credentialId,
          targetEmail: studentData?.student?.email,
          revokeReason: reason.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        onShowToast(data?.error || 'Failed to revoke certificate.', 'error');
        return;
      }
      onShowToast(`Revoked ${credentialId}`, 'info');
      if (studentData?.student?.email) {
        await handleSearchStudent(undefined, studentData.student.email);
      }
      await loadAuditLogs();
    } catch {
      onShowToast('Network error while revoking certificate.', 'error');
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6 max-w-6xl mx-auto">
      {/* ================================================================= */}
      {/* PANEL 1: DUMMY / SAMPLE CERTIFICATE REFERENCE (UI-ONLY, NO KV)     */}
      {/* ================================================================= */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border border-indigo-500/30 space-y-4 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-bold text-white">
                  Dummy / Sample Certificate Reference
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
                  UI Preview Only • Not Saved in KV
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Reference how Course, Guided Project, and BugHunter certificates look and verify field schemas before issuing.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setShowSchemaPreview((s) => !s)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center space-x-1.5 transition"
            >
              <FileCode2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>{showSchemaPreview ? 'Hide JSON Schema' : 'JSON Schema'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPreviewCert(currentSampleCert);
                setIsPreviewOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center space-x-1.5 shadow transition"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Sample Certificate</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              Certificate Type
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
              {(
                [
                  { id: 'course', label: 'Course', Icon: BookOpen },
                  { id: 'project', label: 'Project', Icon: Layers },
                  { id: 'bughunter', label: 'BugHunter', Icon: Bug },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSampleType(id);
                    if (id === 'project' && ALL_PROJECTS[0]) setSampleItemId(ALL_PROJECTS[0].id);
                    if (id === 'course' && tracks[0]) setSampleItemId(tracks[0].id);
                  }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center space-x-1 transition ${
                    sampleType === id
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              Reference Item
            </label>
            {sampleType === 'bughunter' ? (
              <div className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-emerald-300 font-mono">
                BugHunter Arena ({ALL_BUG_CHALLENGES.length} PRs)
              </div>
            ) : (
              <select
                value={sampleItemId}
                onChange={(e) => setSampleItemId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                {sampleType === 'project'
                  ? ALL_PROJECTS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))
                  : tracks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
              </select>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              Seal Tier
            </label>
            <select
              value={sampleGrade}
              onChange={(e) => setSampleGrade(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="Distinction">Distinction (90%+)</option>
              <option value="High Honors">High Honors (80-89%)</option>
              <option value="Honors">Honors (70-79% / Completion)</option>
            </select>
          </div>
        </div>

        {showSchemaPreview && (
          <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-300 overflow-x-auto">
            {JSON.stringify(currentSampleCert, null, 2)}
          </pre>
        )}
      </div>

      {/* ================================================================= */}
      {/* PANEL 2: STUDENT SUPPORT LOOKUP & CERTIFICATE VERIFICATION         */}
      {/* ================================================================= */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-5 shadow-xl">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-white flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>Student Support Lookup, Recovery &amp; Verification (Cloudflare KV)</span>
          </h2>
          <p className="text-xs text-slate-400">
            When a learner reports a certificate issue by email, look up their canonical KV dossier to verify purchases, proctored exam scores, synced progress, and existing credentials.
          </p>
        </div>

        <form onSubmit={(e) => handleSearchStudent(e)} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Student Email (e.g. student@gmail.com), User ID, or Credential ID (DF-PY-...)"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={lookupLoading}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center space-x-2 transition disabled:opacity-50"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{lookupLoading ? 'Inspecting KV...' : 'Lookup Student'}</span>
          </button>
        </form>

        {lookupError && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{lookupError}</span>
          </div>
        )}

        {studentData && (
          <div className="space-y-5 pt-2">
            {/* Evidence Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Account & Purchases */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                  Canonical Account &amp; Access
                </div>
                <div className="font-bold text-white text-sm">{studentData.student.fullName}</div>
                <div className="font-mono text-slate-400 text-[11px]">{studentData.student.email}</div>
                <div className="font-mono text-slate-500 text-[10px] truncate">ID: {studentData.student.id}</div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {studentData.student.hasPromoAccess && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                      VIP / Promo Full Access
                    </span>
                  )}
                  {studentData.student.purchasedCourses.map((c) => (
                    <span key={c} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-mono">
                      course:{c}
                    </span>
                  ))}
                  {studentData.student.purchasedProjects.map((p) => (
                    <span key={p} className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 text-[10px] font-mono">
                      project:{p}
                    </span>
                  ))}
                </div>
                <div className="text-[11px] text-slate-400 pt-1">
                  Verified Receipts: <strong className="text-white">{studentData.student.paymentReceipts.length}</strong>
                </div>
              </div>

              {/* Synced Progress */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  KV Learning Progress
                </div>
                {studentData.progress ? (
                  <div className="space-y-1.5 font-mono text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Total XP:</span>
                      <span className="text-amber-300 font-bold">{studentData.progress.xp || 0} XP</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Completed Lessons:</span>
                      <span className="text-white font-bold">
                        {studentData.progress.completedLessonIds?.length || 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Completed Projects:</span>
                      <span className="text-cyan-300 font-bold">
                        {studentData.progress.completedProjectIds?.length || 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">BugHunter PRs Solved:</span>
                      <span className="text-emerald-300 font-bold">
                        {studentData.progress.completedBugIds?.length || 0} / {ALL_BUG_CHALLENGES.length}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-500 text-xs">
                    No synced KV progress yet (`progress:{studentData.student.id}`).
                  </p>
                )}
              </div>

              {/* Proctored Exams */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  Server Proctored Exam Records
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                  {SECURED_EXAM_TRACK_IDS.filter((tId) => {
                    const ex = studentData.exams?.[tId];
                    return (
                      tId === 'python' ||
                      tId === 'sql' ||
                      (ex && (ex.attemptsCount > 0 || (ex.bestScore !== null && ex.bestScore !== undefined)))
                    );
                  }).map((tId) => {
                    const ex = studentData.exams?.[tId];
                    return (
                      <div
                        key={tId}
                        className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between font-mono text-[11px]"
                      >
                        <span className="uppercase font-bold text-slate-200">{tId}</span>
                        {ex && (ex.attemptsCount > 0 || ex.bestScore !== null) ? (
                          <div className="flex items-center space-x-2">
                            <span className="text-slate-400">{ex.attemptsCount} att</span>
                            <span
                              className={`px-1.5 py-0.5 rounded font-bold ${
                                ex.bestScore !== null && ex.bestScore >= 70
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {ex.bestScore !== null ? `${ex.bestScore}%` : 'No pass'}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-500">None</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Existing Certificates in KV */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Registered Certificates in KV ({studentData.certificates.length})
              </h3>
              {studentData.certificates.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-500">
                  No certificates registered on this student account yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {studentData.certificates.map((cert) => {
                    const theme = getCertificateTheme(cert.certificateType);
                    return (
                      <div
                        key={cert.credentialId}
                        className={`p-4 rounded-xl bg-slate-950 border ${
                          cert.revoked ? 'border-rose-500/40 opacity-75' : theme.cardBorderClass
                        } space-y-2 text-xs`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center space-x-1.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${theme.badgeClass}`}>
                              {theme.shortBadge}
                            </span>
                            {cert.revoked && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                                REVOKED
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-[11px] text-indigo-300">
                            {cert.credentialId}
                          </span>
                        </div>
                        <div className="font-bold text-white">{cert.trackTitle}</div>
                        <div className="text-[11px] text-slate-400">
                          Recipient: <strong className="text-slate-200">{cert.userName}</strong> • Issued: {cert.issuedAt}
                          {cert.issuedByAdmin && ` • Admin: ${cert.issuedByAdmin}`}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewCert(cert);
                              setIsPreviewOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-semibold flex items-center space-x-1"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyVerifyLink(cert.credentialId)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold flex items-center space-x-1"
                          >
                            {copiedId === cert.credentialId ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>Copy /verify Link</span>
                          </button>
                          {!cert.revoked && (
                            <button
                              type="button"
                              onClick={() => handleRevoke(cert.credentialId)}
                              className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[11px] font-semibold flex items-center space-x-1"
                            >
                              <XCircle className="w-3 h-3" />
                              <span>Revoke</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Admin Manual Verification & Issuance Form */}
            <div className="p-5 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Issue / Recover Certificate for {studentData.student.email}</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block">
                    Credential Type
                  </label>
                  <select
                    value={issueType}
                    onChange={(e) => {
                      const next = e.target.value as CertificateType;
                      setIssueType(next);
                      if (next === 'project' && ALL_PROJECTS[0]) setIssueItemId(ALL_PROJECTS[0].id);
                      if (next === 'course' && tracks[0]) setIssueItemId(tracks[0].id);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="course">Course Mastery Certificate</option>
                    <option value="project">Guided Project Certificate</option>
                    <option value="bughunter">BugHunter Production Debugger</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block">
                    Course / Project
                  </label>
                  {issueType === 'bughunter' ? (
                    <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-emerald-300 font-mono">
                      BugHunter Arena ({ALL_BUG_CHALLENGES.length} PRs)
                    </div>
                  ) : (
                    <select
                      value={issueItemId}
                      onChange={(e) => setIssueItemId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-emerald-500"
                    >
                      {issueType === 'project'
                        ? ALL_PROJECTS.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title}
                            </option>
                          ))
                        : tracks.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.title}
                            </option>
                          ))}
                    </select>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block">
                    Recipient Display Name
                  </label>
                  <input
                    type="text"
                    value={recipientNameOverride}
                    onChange={(e) => setRecipientNameOverride(e.target.value)}
                    placeholder="Exact name printed on certificate"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="Support Override / Ticket Reason (required if KV exam/entitlement check has gaps)"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
                <label className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={revokePrevious}
                    onChange={(e) => setRevokePrevious(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-950 text-amber-500"
                  />
                  <span>Revoke &amp; replace existing active certificate for this item</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const meta = resolveIssueItemMeta();
                    setPreviewCert(
                      buildSampleReferenceCertificate({
                        certificateType: issueType,
                        itemId: meta.trackId,
                        itemTitle: meta.trackTitle,
                        language: meta.language,
                        skills: meta.skillsVerified,
                        recipientName: recipientNameOverride.trim() || studentData.student.fullName,
                      })
                    );
                    setIsPreviewOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview Draft</span>
                </button>
                <button
                  type="button"
                  disabled={issuing}
                  onClick={handleAdminIssue}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{issuing ? 'Signing & Issuing...' : 'Verify & Issue Certificate'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* PANEL 3: IMMUTABLE KV AUDIT LOG                                   */}
      {/* ================================================================= */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>KV Certificate Support Audit Log ({globalAuditLogs.length})</span>
          </h3>
          <button
            type="button"
            onClick={loadAuditLogs}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center space-x-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Refresh</span>
          </button>
        </div>

        <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
          {globalAuditLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              No admin certificate issuances or revocations logged yet.
            </p>
          ) : (
            globalAuditLogs.map((log: any, idx: number) => (
              <div
                key={log.id || idx}
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        log.action === 'revoke'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {log.action}
                    </span>
                    <span className="text-indigo-300">{log.credentialId}</span>
                    <span className="text-slate-300">→ {log.targetEmail || log.targetUserId}</span>
                    <span className="text-slate-500">({log.certificateType || 'course'}: {log.trackId})</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Admin: {log.adminEmail}
                    {log.overrideReason ? ` • Reason: ${log.overrideReason}` : ''}
                    {log.reason ? ` • Reason: ${log.reason}` : ''}
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 shrink-0">
                  {log.timestamp ? new Date(log.timestamp).toLocaleString() : ''}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Live Preview Modal */}
      <CertificateModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        certificate={previewCert}
      />
    </div>
  );
};
