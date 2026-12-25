import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { 
  CheckCircle2, 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  Award, 
  Lightbulb, 
  Layers, 
  ArrowRight,
  Hammer,
  Lock,
  ShieldCheck,
  Zap,
  AlertCircle,
  FolderGit2,
  Key,
  Copy,
  Check
} from 'lucide-react';
import { GuidedProject, ProjectMilestone, ExecutionResult, TestResultItem, UserStats } from '../../types';
import { User as UserType } from '../../types/auth';
import { CodeEditor } from '../editor/CodeEditor';
import { OutputPanel } from '../execution/OutputPanel';
import { CodeExecutor } from '../../services/codeExecutor';
import { TestRunner } from '../../services/testRunner';
import { SqlSession, TableSchema } from '../../services/sqlEngine';
import { ProgressStorage } from '../../services/progressStorage';
import { PaymentService } from '../../services/paymentService';
import { AuthService } from '../../services/authService';
import { ExportRepoModal } from '../modals/ExportRepoModal';

interface ProjectWorkspaceProps {
  project: GuidedProject;
  currentUser?: UserType | null;
  onBackToProjects: () => void;
  userStats: UserStats;
  onStatsUpdate: (stats: UserStats) => void;
  onOpenAuth?: (config?: any) => void;
}

export const ProjectWorkspace: React.FC<ProjectWorkspaceProps> = ({
  project: propProject,
  currentUser,
  onBackToProjects,
  userStats,
  onStatsUpdate,
  onOpenAuth,
}) => {
  const [purchaseVersion, setPurchaseVersion] = useState(0);
  const [hydratedProject, setHydratedProject] = useState<GuidedProject | null>(null);
  const [loadingProjectContent, setLoadingProjectContent] = useState(false);
  const [serverAccessDenied, setServerAccessDenied] = useState(false);

  const isSuperAdmin = AuthService.isSuperAdmin(currentUser);
  const localPurchased = isSuperAdmin || PaymentService.isProjectPurchased(propProject, currentUser);
  const isPurchased = localPurchased && !serverAccessDenied;
  const project = hydratedProject && hydratedProject.id === propProject.id ? hydratedProject : propProject;
  const projectPrice = PaymentService.getProjectPrice(project);

  // Hydrate full guided project milestones/tests/solutions from authenticated server API
  useEffect(() => {
    let active = true;
    setServerAccessDenied(false);

    if (!propProject.requiresServerContent || !localPurchased) {
      setHydratedProject(null);
      setLoadingProjectContent(false);
      return;
    }

    setLoadingProjectContent(true);
    fetch(`/api/content/project?id=${encodeURIComponent(propProject.id)}`, {
      method: 'GET',
      credentials: 'include',
    })
      .then(async res => ({ ok: res.ok, status: res.status, data: await res.json().catch(() => ({})) }))
      .then(({ ok, status, data }) => {
        if (!active) return;
        setLoadingProjectContent(false);
        if (ok && data.success && data.project) {
          setHydratedProject(data.project);
          setServerAccessDenied(false);
        } else if (status === 401 || status === 403 || data.requiresAuth || data.requiresPurchase) {
          setHydratedProject(null);
          setServerAccessDenied(true);
        }
      })
      .catch(() => {
        if (active) setLoadingProjectContent(false);
      });

    return () => {
      active = false;
    };
  }, [propProject.id, propProject.requiresServerContent, localPurchased, purchaseVersion, currentUser]);

  const [purchasingType, setPurchasingType] = useState<'project' | 'bundle' | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [showAdminKey, setShowAdminKey] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  // Helper: milestone unlocked check
  // For the two platform SuperAdmins, all milestones are unlocked unconditionally.
  // For learners, Milestone 0 is unlocked once purchased, and subsequent require completion of previous.
  const isMilestoneUnlocked = (idx: number) => {
    if (isSuperAdmin) return true;
    if (!isPurchased) return false;
    if (idx === 0) return true;
    const prevMilestone = project.milestones[idx - 1];
    return userStats.completedMilestoneIds.includes(prevMilestone.id);
  };

  const isMilestoneCompleted = (mId: string) => userStats.completedMilestoneIds.includes(mId);

  // Default to step 0 or the first incomplete milestone
  const [currentStepIndex, setCurrentStepIndex] = useState(() => {
    const firstIncomplete = project.milestones.findIndex(m => !userStats.completedMilestoneIds.includes(m.id));
    return firstIncomplete >= 0 ? firstIncomplete : 0;
  });

  const milestone = project.milestones[currentStepIndex] || project.milestones[0];

  // Code state per milestone
  const [code, setCode] = useState<string>(() => 
    ProgressStorage.getSavedCode(milestone.id, milestone.starterCode)
  );
  const [isRunning, setIsRunning] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [testResults, setTestResults] = useState<TestResultItem[] | null>(null);
  const [unlockedHints, setUnlockedHints] = useState<number>(0);
  const [schemas, setSchemas] = useState<TableSchema[]>([]);
  const [gatingNotice, setGatingNotice] = useState<string | null>(null);
  
  const sqlSessionRef = useRef<SqlSession | null>(null);

  const getReadySqlSession = async (): Promise<SqlSession | undefined> => {
    if (project.language !== 'sql') return undefined;
    if (!sqlSessionRef.current) {
      sqlSessionRef.current = new SqlSession();
    }
    await sqlSessionRef.current.ensureReady(project.initSqlSchema);
    setSchemas(sqlSessionRef.current.getSchema());
    return sqlSessionRef.current;
  };

  // Initialize SQL if project uses SQL
  useEffect(() => {
    let active = true;
    if (project.language === 'sql') {
      getReadySqlSession().then((session) => {
        if (active && session) {
          setSchemas(session.getSchema());
        }
      });
    }

    return () => {
      active = false;
    };
  }, [project.id, project.language, project.initSqlSchema]);

  // When step or server-hydrated project changes, load code
  useEffect(() => {
    if (milestone) {
      setCode(ProgressStorage.getSavedCode(milestone.id, milestone.starterCode));
      setExecutionResult(null);
      setTestResults(null);
      setUnlockedHints(0);
      setGatingNotice(null);
      setCopiedKey(false);
    }
  }, [milestone?.id, hydratedProject?.id]);

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    ProgressStorage.saveCode(milestone.id, newCode);
  };

  const handleRun = async () => {
    setIsRunning(true);
    try {
      const session = await getReadySqlSession();
      const res = await CodeExecutor.executeCode(
        code,
        project.language,
        session
      );
      setExecutionResult(res);
      if (session) {
        setSchemas(session.getSchema());
      }
    } catch (err: any) {
      setExecutionResult({
        success: false,
        logs: [{ type: 'error', args: [err.message || 'Execution error'], timestamp: Date.now() }],
        error: err.message || 'Execution error',
        executionTimeMs: 0
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleVerify = async () => {
    setIsVerifying(true);
    try {
      const session = await getReadySqlSession();
      const exec = await CodeExecutor.executeCode(
        code,
        project.language,
        session
      );
      setExecutionResult(exec);

      const tests = await TestRunner.runTests(
        code,
        project.language,
        milestone.testCases,
        session
      );
      setTestResults(tests);

      const allPassed = tests.length > 0 && tests.every(t => t.passed);
      if (allPassed) {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });

        // Award grounded milestone XP (+50 XP)
        let updated = ProgressStorage.markMilestoneComplete(milestone.id, 50);

        // Check if this was the final milestone of the project!
        const allMilestonesDone = project.milestones.every(m => 
          m.id === milestone.id || updated.completedMilestoneIds.includes(m.id)
        );

        if (allMilestonesDone) {
          updated = ProgressStorage.markProjectComplete(project.id, project.xpReward);
        }

        onStatsUpdate(updated);
      }
    } catch (err: any) {
      setExecutionResult({
        success: false,
        logs: [{ type: 'error', args: [err.message || 'Verification error'], timestamp: Date.now() }],
        error: err.message || 'Verification error',
        executionTimeMs: 0
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleUnlockSingle = () => {
    setPaymentError(null);

    // Pre-Payment Authentication Gate
    if (!currentUser) {
      if (onOpenAuth) {
        onOpenAuth({
          title: `Create an Account to Unlock "${project.title}"`,
          desc: 'Sign in with Google or GitHub to link your guided project access, save code progress, and submit milestones.',
          pendingCheckoutProject: project,
        });
      } else {
        alert('Please sign in or create an account before unlocking this guided project.');
      }
      return;
    }

    setPurchasingType('project');
    PaymentService.openProjectCheckout({
      project,
      currentUser,
      onSuccess: () => {
        setPurchasingType(null);
        setServerAccessDenied(false);
        setPurchaseVersion(v => v + 1);
      },
      onError: (err) => {
        setPurchasingType(null);
        setPaymentError(err);
      }
    });
  };

  const handleUnlockBundle = () => {
    setPaymentError(null);

    // Pre-Payment Authentication Gate
    if (!currentUser) {
      if (onOpenAuth) {
        onOpenAuth({
          title: 'Create an Account for All-Projects Pass',
          desc: 'Sign in with Google or GitHub to link lifetime access across all guided portfolio projects.',
          pendingCheckoutBundle: true,
        });
      } else {
        alert('Please sign in or create an account before unlocking the All-Projects Portfolio Pass.');
      }
      return;
    }

    setPurchasingType('bundle');
    PaymentService.openAllProjectsBundleCheckout({
      currentUser,
      onSuccess: () => {
        setPurchasingType(null);
        setServerAccessDenied(false);
        setPurchaseVersion(v => v + 1);
      },
      onError: (err) => {
        setPurchasingType(null);
        setPaymentError(err);
      }
    });
  };

  // ================= PAYWALL BARRIER VIEW =================
  if (!isPurchased) {
    return (
      <div className="flex flex-col min-h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-3.5rem)] overflow-y-auto bg-slate-950 font-sans p-4 sm:p-6 md:p-12 items-center justify-center">
        {paymentError && (
          <div className="max-w-2xl w-full mb-6 p-4 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-center justify-between shadow-lg">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{paymentError}</span>
            </div>
            <button
              onClick={() => setPaymentError(null)}
              className="text-rose-400 hover:text-rose-200 underline text-xs font-semibold ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="max-w-3xl w-full rounded-2xl bg-slate-900/80 border border-indigo-500/30 p-8 shadow-2xl space-y-6 relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Header */}
          <div className="flex items-center justify-between">
            <button
              onClick={onBackToProjects}
              className="text-xs text-slate-400 hover:text-white transition flex items-center space-x-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Projects Catalog</span>
            </button>

            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
              Paywalled Guided Project
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold uppercase tracking-wider bg-slate-800 text-indigo-400 border border-slate-700">
                {project.language}
              </span>
              <span className="px-2.5 py-0.5 rounded text-[11px] bg-slate-800 text-slate-300">
                {project.difficulty}
              </span>
              <span className="text-xs font-mono font-bold text-amber-400 flex items-center space-x-1">
                <Award className="w-3.5 h-3.5" />
                <span>+{project.xpReward} XP</span>
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              {project.title}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* Sequential Progression Rules */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Curriculum & Milestone Progression</span>
            </h4>
            <div className="space-y-2">
              {project.milestones.map((m, idx) => (
                <div key={m.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-900/60 border border-slate-800/80">
                  <div className="flex items-center space-x-2.5">
                    <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 text-[10px] font-mono flex items-center justify-center text-slate-300">
                      {idx + 1}
                    </span>
                    <span className="text-slate-200 font-medium">{m.title}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {idx === 0 ? '🟢 Unlocks Immediately upon purchase' : `🔒 Unlocks after Milestone ${idx}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Checkout Option */}
          <div className="pt-2">
            <div className="p-6 rounded-xl bg-slate-950/80 border border-indigo-500/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono text-indigo-400 uppercase font-bold tracking-wider">
                  Course Project Lifetime Access
                </span>
                <div className="flex items-baseline space-x-2 mt-1">
                  <span className="text-3xl font-black text-white font-mono">₹{projectPrice}</span>
                  <span className="text-xs text-slate-400">One-Time Fee • Lifetime Pass</span>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Unlocks {project.title} immediately (or get every project across all languages with the All-Projects Bundle for ₹249).
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                <button
                  onClick={handleUnlockSingle}
                  disabled={purchasingType !== null}
                  className="w-full md:w-auto px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/30 transition active:scale-95 disabled:opacity-50 shrink-0"
                >
                  <Lock className="w-4 h-4 text-indigo-200" />
                  <span>{purchasingType === 'project' ? 'Opening Gateway...' : `Unlock Project — ₹${projectPrice}`}</span>
                </button>
                <button
                  onClick={handleUnlockBundle}
                  disabled={purchasingType !== null}
                  className="w-full md:w-auto px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-indigo-500/40 text-indigo-200 font-bold text-xs flex items-center justify-center space-x-1.5 transition disabled:opacity-50 shrink-0"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>{purchasingType === 'bundle' ? 'Opening...' : 'All 39 Projects — ₹249'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loadingProjectContent && propProject.requiresServerContent) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center bg-slate-950 text-slate-400 text-xs font-mono">
        Verifying access & loading guided project workspace...
      </div>
    );
  }

  // ================= ACTIVE WORKSPACE VIEW =================
  const nextMilestone = project.milestones[currentStepIndex + 1];
  const isCurrentStepUnlocked = isMilestoneUnlocked(currentStepIndex);

  return (
    <div className="flex flex-col min-h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-3.5rem)] lg:overflow-hidden bg-slate-950 font-sans">
      {/* Gating Toast Notice */}
      {gatingNotice && (
        <div className="px-4 py-2 bg-amber-950/80 border-b border-amber-500/30 text-amber-200 text-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center space-x-2">
            <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{gatingNotice}</span>
          </div>
          <button
            onClick={() => setGatingNotice(null)}
            className="text-amber-400 hover:text-amber-200 text-xs underline font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Sub-header & Milestones Stepper Bar */}
      <div className="border-b border-slate-800 bg-slate-900/80 px-4 py-2 flex flex-wrap items-center justify-between gap-3 select-none">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBackToProjects}
            className="text-xs text-slate-400 hover:text-white transition flex items-center space-x-1"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>All Projects</span>
          </button>
          <span className="text-slate-600">/</span>
          <div className="flex items-center space-x-2">
            <span className="font-bold text-white text-sm">{project.title}</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
              +{project.xpReward} XP
            </span>
            {isSuperAdmin && (
              <span className="hidden sm:inline-flex items-center space-x-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <ShieldCheck className="w-3 h-3 text-amber-400" />
                <span>SuperAdmin Pass</span>
              </span>
            )}
          </div>
        </div>

        {/* Milestone Steps Bar with Sequential Gating */}
        <div className="flex items-center space-x-1 sm:space-x-2">
          {project.milestones.map((m, idx) => {
            const completed = isMilestoneCompleted(m.id);
            const isCurrent = idx === currentStepIndex;
            const unlocked = isMilestoneUnlocked(idx);

            return (
              <button
                key={m.id}
                onClick={() => {
                  if (!unlocked) {
                    setGatingNotice(`Milestone ${idx + 1} is locked. You must complete and pass Milestone ${idx} first.`);
                    return;
                  }
                  setGatingNotice(null);
                  setCurrentStepIndex(idx);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition ${
                  isCurrent
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : completed
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
                    : unlocked
                    ? 'bg-slate-800/80 text-slate-300 hover:text-white'
                    : 'bg-slate-900/40 text-slate-600 border border-slate-800/60 cursor-not-allowed opacity-60'
                }`}
                title={unlocked ? (completed ? 'Milestone Completed' : `Milestone ${idx + 1}`) : `Locked — Complete Milestone ${idx} first`}
              >
                {completed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : unlocked ? (
                  <span className="font-mono text-[10px] w-3.5 text-center">{idx + 1}</span>
                ) : (
                  <Lock className="w-3 h-3 text-slate-500" />
                )}
                <span className="hidden md:inline">Milestone {idx + 1}</span>
              </button>
            );
          })}

          <div className="flex items-center pl-2 border-l border-slate-800 space-x-2">
            <button
              onClick={() => setIsExportModalOpen(true)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center space-x-1.5 border border-slate-700/80 transition shadow-sm"
              title="Export as GitHub repository with tests and README"
            >
              <FolderGit2 className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Export Repo</span>
            </button>

            {isSuperAdmin && (
              <button
                onClick={() => setShowAdminKey(prev => !prev)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center space-x-1.5 border transition shadow-sm ${
                  showAdminKey
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-amber-500/20'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25'
                }`}
                title="SuperAdmin Solution Key: View verified answer key for this milestone"
              >
                <Key className="w-3.5 h-3.5" />
                <span>{showAdminKey ? 'Hide Key' : 'Solution Key'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 lg:overflow-hidden">
        {/* Left Column: Milestone instructions (5 cols) */}
        <div className="lg:col-span-5 lg:h-full lg:overflow-y-auto border-b lg:border-b-0 lg:border-r border-slate-800 p-4 sm:p-5 space-y-5 bg-slate-900/40">
          {!isCurrentStepUnlocked ? (
            <div className="p-6 rounded-2xl bg-slate-950/80 border border-amber-500/30 text-center space-y-4 my-8">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Milestone {currentStepIndex + 1} is Locked</h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                DevForge uses sequential engineering milestones. You must successfully pass all automated unit tests for Milestone {currentStepIndex} to unlock this step.
              </p>
              <button
                onClick={() => setCurrentStepIndex(currentStepIndex - 1 >= 0 ? currentStepIndex - 1 : 0)}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition"
              >
                Back to Milestone {currentStepIndex}
              </button>
            </div>
          ) : (
            <>
              <div>
                <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  <Hammer className="w-3.5 h-3.5" />
                  <span>Step {milestone.stepNumber} of {project.milestones.length}</span>
                </div>
                <h2 className="text-xl font-extrabold text-white mt-1">{milestone.title}</h2>
              </div>

              {/* Project Goals Checklist */}
              <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/50 space-y-2">
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Project Architecture
                </h4>
                <div className="grid grid-cols-1 gap-1 text-xs text-slate-300">
                  {project.whatYouWillBuild.map((item, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <span className="text-cyan-400 font-bold">✓</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Milestone Instructions Markdown */}
              <div className="prose prose-invert prose-xs max-w-none text-slate-300 space-y-3 leading-relaxed">
                {milestone.instructionMarkdown.split('\n\n').map((paragraph, pIdx) => {
                  if (paragraph.startsWith('### ')) {
                    return (
                      <h3 key={pIdx} className="text-base font-bold text-white mt-3 pb-1 border-b border-slate-800">
                        {paragraph.replace('### ', '')}
                      </h3>
                    );
                  }
                  if (paragraph.startsWith('```')) {
                    const lines = paragraph.split('\n');
                    const codeBlock = lines.slice(1, -1).join('\n');
                    return (
                      <pre key={pIdx} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-[11px] overflow-x-auto">
                        <code>{codeBlock}</code>
                      </pre>
                    );
                  }
                  return (
                    <p key={pIdx} className="text-xs text-slate-300">
                      {paragraph}
                    </p>
                  );
                })}
              </div>

              {/* Hints Accordion */}
              {milestone.hints && milestone.hints.length > 0 && (
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
                      <Lightbulb className="w-4 h-4 text-amber-400" />
                      <span>Hints ({unlockedHints}/{milestone.hints.length})</span>
                    </span>
                    {unlockedHints < milestone.hints.length && (
                      <button
                        onClick={() => setUnlockedHints(h => h + 1)}
                        className="text-xs text-indigo-400 hover:text-indigo-300 underline font-medium"
                      >
                        Unlock Next Hint
                      </button>
                    )}
                  </div>

                  {unlockedHints > 0 && (
                    <div className="space-y-1.5">
                      {milestone.hints.slice(0, unlockedHints).map((hint, hIdx) => (
                        <div
                          key={hIdx}
                          className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs"
                        >
                          <strong>Hint {hIdx + 1}:</strong> {hint}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Admin Solution Key (Restricted strictly to the two platform SuperAdmins) */}
              {isSuperAdmin && (
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5 text-xs font-semibold text-amber-300">
                      <Key className="w-4 h-4 text-amber-400" />
                      <span>Admin Solution Key</span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        👑 TWO ADMINS ONLY
                      </span>
                    </div>
                    <button
                      onClick={() => setShowAdminKey(prev => !prev)}
                      className="text-xs text-amber-400 hover:text-amber-300 underline font-medium flex items-center space-x-1"
                    >
                      <span>{showAdminKey ? 'Hide Key' : 'Reveal Key'}</span>
                    </button>
                  </div>

                  {showAdminKey && (
                    <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 space-y-2.5 shadow-xl">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-amber-200/90 font-mono font-semibold">
                          Milestone {milestone.stepNumber} Verified Solution
                        </span>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(milestone.solutionCode);
                              setCopiedKey(true);
                              setTimeout(() => setCopiedKey(false), 2000);
                            }}
                            className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[10px] font-mono font-semibold flex items-center space-x-1 border border-amber-500/30 transition"
                          >
                            {copiedKey ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
                          </button>
                          <button
                            onClick={() => handleCodeChange(milestone.solutionCode)}
                            className="px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-semibold flex items-center space-x-1 shadow transition"
                            title="Replace editor code with this verified solution"
                          >
                            <Sparkles className="w-3 h-3 text-amber-300" />
                            <span>Load Into Editor</span>
                          </button>
                        </div>
                      </div>

                      <pre className="p-3 rounded-lg bg-slate-950 border border-amber-500/30 text-amber-100 font-mono text-[11px] overflow-x-auto max-h-64 select-text whitespace-pre leading-relaxed">
                        {milestone.solutionCode}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {/* Next Milestone Banner when tests pass */}
              {testResults && testResults.length > 0 && testResults.every(t => t.passed) && (
                nextMilestone ? (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/60 to-teal-950/60 border border-emerald-500/40 space-y-2">
                    <div className="flex items-center space-x-2 text-emerald-300 text-xs font-semibold">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      <span>Milestone {milestone.stepNumber} Verified & Passed! +50 XP Awarded</span>
                    </div>
                    <p className="text-[11px] text-emerald-200/80">
                      Milestone {milestone.stepNumber + 1} has been unlocked for your workspace.
                    </p>
                    <button
                      onClick={() => setCurrentStepIndex(currentStepIndex + 1)}
                      className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center space-x-1.5 shadow-lg shadow-emerald-600/30 transition"
                    >
                      <span>Advance to Milestone {milestone.stepNumber + 1}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/60 to-indigo-950/60 border border-amber-500/40 space-y-2 text-center">
                    <div className="flex items-center justify-center space-x-2 text-amber-300 text-sm font-bold">
                      <Award className="w-4 h-4 text-amber-400" />
                      <span>Project Fully Completed! 🏆</span>
                    </div>
                    <p className="text-xs text-slate-300">
                      You passed all milestones and earned the verified project badge!
                    </p>
                    <div className="flex flex-col gap-2 pt-1">
                      <button
                        onClick={() => setIsExportModalOpen(true)}
                        className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/30 transition active:scale-95"
                      >
                        <FolderGit2 className="w-3.5 h-3.5 text-indigo-200" />
                        <span>Export to GitHub Repository</span>
                      </button>
                      <button
                        onClick={onBackToProjects}
                        className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center justify-center space-x-1.5 transition"
                      >
                        <span>Back to Projects Catalog</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              )}
            </>
          )}
        </div>

        {/* Right Column: Editor + Output (7 cols) */}
        <div className="lg:col-span-7 h-full flex flex-col overflow-hidden p-3 gap-3 bg-slate-950">
          <div className="flex-1 min-h-[300px]">
            <CodeEditor
              code={code}
              onChange={handleCodeChange}
              language={project.language}
              onRun={handleRun}
              onVerify={handleVerify}
              onReset={() => handleCodeChange(milestone.starterCode)}
              isRunning={isRunning}
              isVerifying={isVerifying}
              hasTests={milestone.testCases.length > 0}
            />
          </div>

          <div className="h-[260px] min-h-[220px]">
            <OutputPanel
              language={project.language}
              executionResult={executionResult}
              testResults={testResults}
              onClearConsole={() => setExecutionResult(null)}
              schemas={schemas}
            />
          </div>
        </div>
      </div>

      {/* Export to GitHub Repository Modal */}
      <ExportRepoModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        project={project}
        userCode={code}
      />
    </div>
  );
};