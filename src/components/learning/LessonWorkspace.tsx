import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  Lightbulb, 
  Sparkles, 
  Award, 
  ArrowRight,
  BookOpen,
  Code2,
  Play,
  AlertTriangle,
  Menu,
  X,
  Circle,
  RotateCcw,
  HelpCircle,
  Terminal,
  ExternalLink,
  Search,
  ChevronDown,
  Presentation,
  Film,
  FileText,
  Video,
  Lock
} from 'lucide-react';
import { Lesson, Track, ExecutionResult, TestResultItem, UserStats } from '../../types';
import { User } from '../../types/auth';
import { PaymentService } from '../../services/paymentService';
import { CoursePaywallLock } from './CoursePaywallLock';
import { CodeEditor } from '../editor/CodeEditor';
import { OutputPanel } from '../execution/OutputPanel';
import { CodeExecutor } from '../../services/codeExecutor';
import { TestRunner } from '../../services/testRunner';
import { SqlSession, TableSchema } from '../../services/sqlEngine';
import { ProgressStorage } from '../../services/progressStorage';
import { YouTubePlayer } from '../video/YouTubePlayer';
import { LectureMediaViewer } from '../media/LectureMediaViewer';
import { AuthService } from '../../services/authService';
import { CourseStorageService } from '../../services/courseStorageService';
import { QuizService } from '../../services/quizService';
import { CourseQuiz } from '../../types/quiz';
import { CourseQuizModal } from '../quiz/CourseQuizModal';
import { getLessonMediaStatus } from '../../utils/slides';

interface LessonWorkspaceProps {
  track: Track;
  lesson: Lesson;
  onNavigateLesson: (lessonId: string) => void;
  onBackToTracks: () => void;
  userStats: UserStats;
  onStatsUpdate: (stats: UserStats) => void;
  onClaimCertificate?: (track: Track) => void;
  onOpenAdmin?: (trackSlug: string, lessonId: string) => void;
  currentUser?: User | null;
  onOpenAuth?: (config?: any) => void;
}

export const LessonWorkspace: React.FC<LessonWorkspaceProps> = ({
  track,
  lesson: propLesson,
  onNavigateLesson,
  onBackToTracks,
  userStats,
  onStatsUpdate,
  onClaimCertificate,
  onOpenAdmin,
  currentUser = null,
  onOpenAuth = () => {}
}) => {
  const [hydratedLesson, setHydratedLesson] = useState<Lesson | null>(null);
  const [loadingLessonContent, setLoadingLessonContent] = useState(false);
  const [lessonLoadError, setLessonLoadError] = useState<string | null>(null);
  const [lessonFetchNonce, setLessonFetchNonce] = useState(0);
  const [serverAccessDenied, setServerAccessDenied] = useState(false);
  const [coursePurchased, setCoursePurchased] = useState(() => PaymentService.isCoursePurchased(track.id, currentUser));
  const [pendingCheckpointQuiz, setPendingCheckpointQuiz] = useState<CourseQuiz | null>(null);
  const [isCheckpointModalOpen, setIsCheckpointModalOpen] = useState(false);

  useEffect(() => {
    setCoursePurchased(PaymentService.isCoursePurchased(track.id, currentUser));
  }, [track.id, currentUser]);

  const lesson = hydratedLesson && hydratedLesson.id === propLesson.id ? hydratedLesson : propLesson;
  const currentIndex = track.lessons.findIndex(l => l.id === propLesson.id);
  const isFreePreview = currentIndex < 3;
  const isLocked = (!isFreePreview && !coursePurchased) || serverAccessDenied;

  // Hydrate paid lesson content from authenticated server endpoint
  useEffect(() => {
    let active = true;
    setServerAccessDenied(false);
    setLessonLoadError(null);

    if (!propLesson.requiresServerContent || (!isFreePreview && !coursePurchased)) {
      setHydratedLesson(null);
      setLoadingLessonContent(false);
      return;
    }

    setLoadingLessonContent(true);
    CourseStorageService.fetchFullLesson(track.id, propLesson.id)
      .then(res => {
        if (!active) return;
        setLoadingLessonContent(false);
        if (res.success && res.lesson) {
          setHydratedLesson(res.lesson);
          setServerAccessDenied(false);
          setLessonLoadError(null);
        } else if (res.requiresAuth || res.requiresPurchase) {
          setHydratedLesson(null);
          setServerAccessDenied(true);
        } else {
          setHydratedLesson(null);
          setLessonLoadError(res.error || 'Could not load lesson materials. Please retry.');
        }
      })
      .catch(() => {
        if (!active) return;
        setLoadingLessonContent(false);
        setLessonLoadError('Network error while loading lesson content. Check your connection and retry.');
      });

    return () => {
      active = false;
    };
  }, [track.id, propLesson.id, propLesson.requiresServerContent, isFreePreview, coursePurchased, lessonFetchNonce]);

  // Course Outline Sidebar Drawer state
  const [isOutlineOpen, setIsOutlineOpen] = useState(false);
  const [drawerSearch, setDrawerSearch] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() => ({
    [lesson.category]: true
  }));

  // Auto-expand current category when lesson changes & reset guide tab
  useEffect(() => {
    if (lesson?.category) {
      setExpandedCategories(prev => ({ ...prev, [lesson.category]: true }));
    }
    setGuideTab('concept');
  }, [lesson.id, lesson.category]);

  // Helper to retrieve saved code, auto-upgrading unmodified starter code and resetting stale spoilers
  const getInitialEditorCode = (currentLesson: Lesson): string => {
    const stats = ProgressStorage.getStats();
    const isLessonDone = ProgressStorage.isLessonCompleteForUser(currentLesson, stats);
    const saved = ProgressStorage.getSavedCodeWithUpgrade(currentLesson.id, currentLesson.initialCode, isLessonDone);

    if (!saved.trim() && currentLesson.initialCode.trim()) {
      return currentLesson.initialCode;
    }

    // If Python lesson has stale JS syntax (e.g. console.log or // 👉) in localStorage from cross-track cache
    if (
      currentLesson.language === 'python' &&
      (saved.includes('console.log') || saved.includes('// 👉') || saved.includes('function ') || saved.includes('const ') || saved.includes('let '))
    ) {
      ProgressStorage.resetToLatestStarter(currentLesson.id, currentLesson.initialCode);
      return currentLesson.initialCode;
    }

    // If user hasn't completed the lesson, but saved code has legacy emoji hints or matches solutionCode,
    // reset to the clean starter scaffold
    if (
      !isLessonDone &&
      (saved.includes('👉') ||
       (saved.trim() === currentLesson.solutionCode.trim() &&
        currentLesson.initialCode.trim() !== currentLesson.solutionCode.trim()))
    ) {
      ProgressStorage.resetToLatestStarter(currentLesson.id, currentLesson.initialCode);
      return currentLesson.initialCode;
    }
    return saved;
  };

  // Code & Execution state
  const [code, setCode] = useState<string>(() => 
    getInitialEditorCode(lesson)
  );
  const [isRunning, setIsRunning] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isReadyToSubmit, setIsReadyToSubmit] = useState(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [testResults, setTestResults] = useState<TestResultItem[] | null>(null);
  const [unlockedHints, setUnlockedHints] = useState<number>(0);
  const [showSolutionConfirm, setShowSolutionConfirm] = useState(false);
  const [schemas, setSchemas] = useState<TableSchema[]>([]);

  const getInitialGuideTab = (l: Lesson): 'concept' | 'slides' | 'video' | 'pdf' => {
    const status = getLessonMediaStatus(l.media, l.videoUrl);
    if (status.hasSlides) return 'slides';
    if (status.hasVideo) return 'video';
    if (status.hasPdf) return 'pdf';
    return 'concept';
  };

  const [guideTab, setGuideTab] = useState<'concept' | 'slides' | 'video' | 'pdf'>(() => 
    getInitialGuideTab(lesson)
  );
  
  const sqlSessionRef = useRef<SqlSession | null>(null);

  const getReadySqlSession = async (forceReset = false): Promise<SqlSession | undefined> => {
    if (lesson.language !== 'sql') return undefined;
    if (!sqlSessionRef.current) {
      sqlSessionRef.current = new SqlSession();
    }
    await sqlSessionRef.current.ensureReady(lesson.initSqlSchema, forceReset);
    setSchemas(sqlSessionRef.current.getSchema());
    return sqlSessionRef.current;
  };

  // Pre-initialize SQL Session if SQL lesson
  useEffect(() => {
    let active = true;
    if (lesson.language === 'sql') {
      getReadySqlSession().then((session) => {
        if (active && session) {
          setSchemas(session.getSchema());
        }
      }).catch(err => {
        console.error('Failed to pre-init SQL session:', err);
      });
    }

    return () => {
      active = false;
    };
  }, [lesson.id, lesson.language, lesson.initSqlSchema]);

  // When lesson or server-hydrated content changes, reset editor/SQL state
  useEffect(() => {
    setCode(getInitialEditorCode(lesson));
    setExecutionResult(null);
    setTestResults(null);
    setIsReadyToSubmit(false);
    setUnlockedHints(0);
    setShowSolutionConfirm(false);
    setIsOutlineOpen(false);
    setGuideTab(getInitialGuideTab(lesson));
    if (lesson.language === 'sql' && sqlSessionRef.current) {
      sqlSessionRef.current.resetDatabase(lesson.initSqlSchema).then(() => {
        if (sqlSessionRef.current) {
          setSchemas(sqlSessionRef.current.getSchema());
        }
      }).catch(console.error);
    }
  }, [lesson.id, hydratedLesson?.id]);

  // If curriculum hydration from KV updates initialCode/media for the currently open lesson ID
  useEffect(() => {
    setCode((prev) => (!prev.trim() && lesson.initialCode.trim() ? getInitialEditorCode(lesson) : prev));
    const targetTab = getInitialGuideTab(lesson);
    setGuideTab((prev) => (prev === 'concept' && targetTab !== 'concept' ? targetTab : prev));
  }, [lesson.id, lesson.initialCode, lesson.media, lesson.videoUrl]);

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    ProgressStorage.saveCode(lesson.id, newCode, lesson.initialCode);
    setIsReadyToSubmit(false);
  };

  const handleRun = async () => {
    setIsRunning(true);
    try {
      const session = await getReadySqlSession();
      const res = await CodeExecutor.executeCode(
        code, 
        lesson.language, 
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

  // Run the Worked Example (or any additional example) in the console
  const handleRunWorkedExample = async (targetCode?: string) => {
    const codeToRun = targetCode || lesson.workedExample?.code;
    if (!codeToRun) return;
    setIsRunning(true);
    try {
      const session = await getReadySqlSession();
      const res = await CodeExecutor.executeCode(
        codeToRun,
        lesson.language,
        session
      );
      setExecutionResult(res);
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
        lesson.language, 
        session
      );
      setExecutionResult(exec);

      const tests = await TestRunner.runTests(
        code, 
        lesson.language, 
        lesson.testCases, 
        session
      );
      setTestResults(tests);

      const allPassed = tests.length > 0 && tests.every(t => t.passed);
      if (allPassed) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
        setIsReadyToSubmit(true);
      } else {
        setIsReadyToSubmit(false);
      }
    } catch (err: any) {
      setExecutionResult({
        success: false,
        logs: [{ type: 'error', args: [err.message || 'Verification error'], timestamp: Date.now() }],
        error: err.message || 'Verification error',
        executionTimeMs: 0
      });
      setIsReadyToSubmit(false);
    } finally {
      setIsVerifying(false);
    }
  };

  const nextLesson = track.lessons[currentIndex + 1];
  const prevLesson = track.lessons[currentIndex - 1];
  const isCompleted = ProgressStorage.isLessonCompleteForUser(lesson, userStats);
  const isLessonUpdated = ProgressStorage.isLessonUpdatedForUser(lesson, userStats);
  const needsReverify = ProgressStorage.requiresRecompletionForUser(lesson, userStats);
  const earnedCertTrackIds = new Set(
    AuthService.getUserCertificates().map(c => String(c.trackId || '').toLowerCase())
  );
  const trackProgress = ProgressStorage.getTrackCompletionStats(track, userStats, earnedCertTrackIds);
  const completedInTrack = trackProgress.completedCount;
  const progressPercent = trackProgress.progressPercent;
  const allTestsPassed = testResults && testResults.length > 0 && testResults.every(t => t.passed);

  // Trigger module assessment when completing the last lesson of a module that has an un-passed checkpoint
  const isLastLessonInModule = Boolean(nextLesson && nextLesson.category !== lesson.category);
  const moduleCheckpoint = isLastLessonInModule
    ? QuizService.getModuleCheckpoint(track.id, lesson.category)
    : undefined;
  const moduleCheckpointBest = moduleCheckpoint ? QuizService.getBestAttempt(moduleCheckpoint.id) : null;
  const needsModuleCheckpoint = Boolean(moduleCheckpoint && (!moduleCheckpointBest || !moduleCheckpointBest.passed));

  const handleSubmitAndProceed = () => {
    // Award XP on first completion and record completed contentVersion
    const nextStats = ProgressStorage.markLessonComplete(lesson.id, lesson.xp, lesson.contentVersion || 1);
    onStatsUpdate(nextStats);

    if (needsModuleCheckpoint && moduleCheckpoint) {
      setPendingCheckpointQuiz(moduleCheckpoint);
      setIsCheckpointModalOpen(true);
      return;
    }

    if (nextLesson) {
      onNavigateLesson(nextLesson.id);
    } else if (onClaimCertificate) {
      onClaimCertificate(track);
    }
  };

  const handleReset = () => {
    setCode(lesson.initialCode);
    ProgressStorage.resetToLatestStarter(lesson.id, lesson.initialCode);
    setExecutionResult(null);
    setTestResults(null);
    setIsReadyToSubmit(false);
  };

  const handleShowSolution = () => {
    setCode(lesson.solutionCode);
    ProgressStorage.saveCode(lesson.id, lesson.solutionCode);
    setShowSolutionConfirm(false);
    setIsReadyToSubmit(false);
  };

  // Global Enter shortcut: When ready to submit, Enter advances to next lesson
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (isReadyToSubmit && e.key === 'Enter') {
        const isEditingInEditor = document.activeElement?.classList.contains('inputarea');
        if (e.ctrlKey || e.metaKey || !isEditingInEditor) {
          e.preventDefault();
          handleSubmitAndProceed();
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isReadyToSubmit, nextLesson, lesson.id, lesson.xp]);

  return (
    <div className="flex flex-col min-h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-3.5rem)] lg:overflow-hidden bg-slate-950 font-sans relative">
      {/* Sub-header / Wayfinding bar */}
      <div className="min-h-12 border-b border-slate-800 bg-slate-900/90 backdrop-blur px-3 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs select-none z-20">
        {/* Left: Outline Drawer Toggle + Breadcrumb */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsOutlineOpen(!isOutlineOpen)}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 text-xs font-semibold transition"
            title="Open Course Table of Contents"
          >
            <Menu className="w-3.5 h-3.5" />
            <span>Curriculum ({completedInTrack}/{track.lessons.length})</span>
          </button>

          <div className="hidden sm:flex items-center space-x-2 text-slate-400">
            <button 
              onClick={onBackToTracks}
              className="hover:text-slate-200 transition font-medium"
            >
              {track.title}
            </button>
            <span>/</span>
            <span className="text-white font-semibold truncate max-w-xs">{lesson.title}</span>
          </div>

          {needsReverify ? (
            <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-semibold">
              <Sparkles className="w-3 h-3" />
              <span>Re-verify Required</span>
            </span>
          ) : isCompleted && (
            <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold">
              <CheckCircle2 className="w-3 h-3" />
              <span>Passed</span>
            </span>
          )}

          {isCompleted && isLessonUpdated && !needsReverify && (
            <span className="hidden sm:inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 text-[10px] font-semibold">
              <Sparkles className="w-2.5 h-2.5" />
              <span>Updated</span>
            </span>
          )}

          {isFreePreview ? (
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Free Preview
            </span>
          ) : coursePurchased ? (
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Full Access
            </span>
          ) : (
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center space-x-1">
              <Lock className="w-2.5 h-2.5" />
              <span>₹199 Pass Required</span>
            </span>
          )}
        </div>

        {/* Right: Progress indicator & Prev/Next buttons */}
        <div className="flex items-center space-x-2.5">
          <div className="hidden md:flex items-center space-x-2 text-slate-400">
            <span className="text-[11px] font-mono">{progressPercent}% Completed</span>
            <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-gradient-to-r ${track.color}`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="flex items-center space-x-1 bg-slate-800/80 p-0.5 rounded-lg border border-slate-700">
            <button
              onClick={() => prevLesson && onNavigateLesson(prevLesson.id)}
              disabled={!prevLesson}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:hover:bg-slate-800 text-xs font-medium flex items-center space-x-1 transition"
              title="Previous Lesson"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Prev</span>
            </button>

            <span className="px-2 text-slate-400 font-mono text-[11px]">
              {currentIndex + 1} of {track.lessons.length}
            </span>

            <button
              onClick={() => nextLesson && onNavigateLesson(nextLesson.id)}
              disabled={!nextLesson}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:hover:bg-slate-800 text-xs font-medium flex items-center space-x-1 transition"
              title="Next Lesson"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Slide-out Course Outline Drawer */}
      {isOutlineOpen && (
        <div className="absolute inset-y-0 left-0 w-88 max-w-[90vw] sm:w-96 bg-slate-900 border-r border-slate-800 z-30 shadow-2xl flex flex-col animate-in slide-in-from-left duration-200">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-white">{track.title}</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">{completedInTrack} of {track.lessons.length} lessons completed</p>
            </div>
            <button
              onClick={() => setIsOutlineOpen(false)}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search box for 100-150 lessons */}
          <div className="p-3 border-b border-slate-800/80 bg-slate-950/40">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={drawerSearch}
                onChange={e => setDrawerSearch(e.target.value)}
                placeholder={`Search ${track.lessons.length} topics...`}
                className="w-full bg-slate-900 text-xs text-white placeholder-slate-500 rounded-lg pl-8 pr-3 py-1.5 border border-slate-700/80 focus:outline-none focus:border-indigo-500"
              />
              {drawerSearch && (
                <button
                  onClick={() => setDrawerSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {drawerSearch.trim() ? (
              <div className="space-y-1">
                {track.lessons
                  .filter(l => 
                    l.title.toLowerCase().includes(drawerSearch.toLowerCase()) ||
                    l.description.toLowerCase().includes(drawerSearch.toLowerCase()) ||
                    (l.concepts && l.concepts.some(c => c.toLowerCase().includes(drawerSearch.toLowerCase())))
                  )
                  .map((l) => {
                    const isCurrent = l.id === lesson.id;
                    const isDone = ProgressStorage.isLessonCompleteForUser(l, userStats);
                    const hasUpdate = ProgressStorage.isLessonUpdatedForUser(l, userStats);
                    const lIdx = track.lessons.findIndex(item => item.id === l.id);
                    const isLFree = lIdx < 3;
                    return (
                      <button
                        key={l.id}
                        onClick={() => {
                          onNavigateLesson(l.id);
                          setIsOutlineOpen(false);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl text-xs flex items-center justify-between transition ${
                          isCurrent
                            ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 font-semibold'
                            : isDone
                            ? 'bg-slate-950/40 text-slate-300 hover:bg-slate-800/60'
                            : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 truncate mr-2">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : !isLFree && !coursePurchased ? (
                            <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          ) : (
                            <Circle className={`w-4 h-4 shrink-0 ${isCurrent ? 'text-indigo-400' : 'text-slate-600'}`} />
                          )}
                          <span className="truncate">{l.title}</span>
                          {hasUpdate && (
                            <span className="px-1.5 py-0.2 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 text-[9px] font-semibold shrink-0">
                              Updated
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 shrink-0">
                          {isLFree ? 'FREE' : `+${l.xp} XP`}
                        </span>
                      </button>
                    );
                  })}
              </div>
            ) : (
              Object.entries(
                track.lessons.reduce((acc, l) => {
                  const cat = l.category || 'General';
                  if (!acc[cat]) acc[cat] = [];
                  acc[cat].push(l);
                  return acc;
                }, {} as Record<string, Lesson[]>)
              ).map(([categoryName, catLessons]) => {
                const isExpanded = expandedCategories[categoryName] ?? true;
                const completedInCat = catLessons.filter(l => ProgressStorage.isLessonCompleteForUser(l, userStats)).length;
                const isCatDone = completedInCat === catLessons.length;
                const hasActive = catLessons.some(l => l.id === lesson.id);

                return (
                  <div key={categoryName} className="rounded-xl border border-slate-800/80 bg-slate-950/40 overflow-hidden">
                    <button
                      onClick={() => setExpandedCategories(prev => ({ ...prev, [categoryName]: !isExpanded }))}
                      className="w-full p-2.5 bg-slate-900/80 hover:bg-slate-800/60 text-left flex items-center justify-between transition"
                    >
                      <div className="flex items-center space-x-2 truncate mr-2">
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                        <span className={`text-xs font-bold truncate ${hasActive ? 'text-indigo-300' : 'text-slate-200'}`}>
                          {categoryName}
                        </span>
                      </div>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full shrink-0 ${
                        isCatDone 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {completedInCat}/{catLessons.length}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="p-1.5 space-y-1">
                        {catLessons.map((l) => {
                          const isCurrent = l.id === lesson.id;
                          const isDone = ProgressStorage.isLessonCompleteForUser(l, userStats);
                          const hasUpdate = ProgressStorage.isLessonUpdatedForUser(l, userStats);
                          const lIdx = track.lessons.findIndex(item => item.id === l.id);
                          const isLFree = lIdx < 3;
                          return (
                            <button
                              key={l.id}
                              onClick={() => {
                                onNavigateLesson(l.id);
                                setIsOutlineOpen(false);
                              }}
                              className={`w-full text-left p-2 rounded-lg text-xs flex items-center justify-between transition ${
                                isCurrent
                                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 font-semibold'
                                  : isDone
                                  ? 'text-slate-300 hover:bg-slate-800/50'
                                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                              }`}
                            >
                              <div className="flex items-center space-x-2 truncate mr-2">
                                {isDone ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                ) : !isLFree && !coursePurchased ? (
                                  <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                ) : (
                                  <Circle className={`w-3.5 h-3.5 shrink-0 ${isCurrent ? 'text-indigo-400' : 'text-slate-600'}`} />
                                )}
                                <span className="truncate">{l.title}</span>
                                {hasUpdate && (
                                  <span className="px-1.5 py-0.2 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 text-[9px] font-semibold shrink-0">
                                    Updated
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-slate-500 shrink-0">
                                {isLFree ? 'FREE' : `+${l.xp} XP`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="p-3 border-t border-slate-800 bg-slate-950/60">
            <button
              onClick={() => {
                setIsOutlineOpen(false);
                onBackToTracks();
              }}
              className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium text-center transition"
            >
              ← Back to All Courses
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace Split: Left Guide (5 cols) & Right Editor (7 cols) or Paywall Lock */}
      {isLocked ? (
        <CoursePaywallLock
          track={track}
          lesson={lesson}
          lessonIndex={currentIndex}
          currentUser={currentUser || null}
          onOpenAuth={onOpenAuth}
          onCourseUnlocked={() => {
            setServerAccessDenied(false);
            setCoursePurchased(true);
          }}
        />
      ) : loadingLessonContent && lesson.requiresServerContent ? (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 p-4 gap-4 bg-slate-950 animate-pulse">
          <div className="lg:col-span-5 space-y-4 p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
            <div className="h-5 w-1/3 rounded bg-slate-800" />
            <div className="h-7 w-4/5 rounded bg-slate-800" />
            <div className="aspect-video w-full rounded-xl bg-slate-800/80" />
            <div className="h-24 w-full rounded-xl bg-slate-800/60" />
          </div>
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="flex-1 min-h-[300px] rounded-xl bg-slate-900/60 border border-slate-800" />
            <div className="h-56 rounded-xl bg-slate-900/60 border border-slate-800" />
          </div>
        </div>
      ) : lessonLoadError && lesson.requiresServerContent ? (
        <div className="flex-1 flex items-center justify-center p-6 bg-slate-950">
          <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-rose-500/40 p-6 text-center space-y-4">
            <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
            <div className="space-y-1">
              <h2 className="text-base font-bold text-white">Failed to Load Lesson</h2>
              <p className="text-xs text-slate-400 leading-relaxed">{lessonLoadError}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setLessonFetchNonce((n) => n + 1)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
              >
                Retry Loading Lesson
              </button>
              <button
                type="button"
                onClick={onBackToTracks}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
              >
                Back to Courses
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 lg:overflow-hidden">
        {/* ========================================================= */}
        {/* LEFT COLUMN: THE GUIDE (Concept + Example + Task + Hints) */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 lg:h-full lg:overflow-y-auto border-b lg:border-b-0 lg:border-r border-slate-800 p-4 sm:p-5 space-y-6 bg-slate-900/40">
          {/* Header Title & Badges */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  Lesson {currentIndex + 1} of {track.lessons.length}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                  {lesson.category}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/20 flex items-center space-x-1">
                  <Award className="w-3 h-3" />
                  <span>+{lesson.xp} XP</span>
                </span>
              </div>

              {AuthService.isAdmin() && AuthService.isAdminSessionActive() && onOpenAdmin && (
                <button
                  onClick={() => onOpenAdmin(track.slug, lesson.id)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-[11px] font-semibold flex items-center space-x-1 transition shadow-sm"
                  title="Open this lesson in the Admin Portal"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Admin Edit</span>
                </button>
              )}
            </div>

            <h1 className="text-xl font-extrabold text-white tracking-tight">{lesson.title}</h1>
            <p className="text-xs text-slate-300 leading-relaxed">{lesson.description}</p>

            {(isLessonUpdated || needsReverify) && (
              <div className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
                needsReverify
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                  : 'bg-sky-500/10 border-sky-500/30 text-sky-200'
              }`}>
                <div className="leading-relaxed">
                  {needsReverify ? (
                    <span>
                      <strong>Major Update:</strong> This lesson was revised. Load the latest starter and re-submit to verify completion.
                    </span>
                  ) : (
                    <span>
                      <strong>Lesson Updated:</strong> New content or starter challenge is available (your progress and XP stay saved).
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-semibold text-[11px] flex items-center space-x-1 shrink-0 transition"
                >
                  <RotateCcw className="w-3 h-3 text-cyan-400" />
                  <span>Load Latest Starter</span>
                </button>
              </div>
            )}
          </div>

          {(() => {
            const mediaStatus = getLessonMediaStatus(lesson.media, lesson.videoUrl);

            return (
              <>
                {/* Media Segmented Controls & Viewer: Only rendered if admin uploaded media */}
                {mediaStatus.hasMedia && (
                  <div className="space-y-3.5 mb-2">
                    {/* Top Segmented Mode Switcher */}
                    <div className="flex items-center justify-between p-1 rounded-xl bg-slate-950 border border-slate-800 shadow-inner">
                      <div className="flex items-center space-x-1">
                        {mediaStatus.hasSlides && (
                          <button
                            type="button"
                            onClick={() => setGuideTab('slides')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
                              guideTab === 'slides'
                                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                                : 'text-slate-400 hover:text-amber-300'
                            }`}
                          >
                            <Presentation className="w-3.5 h-3.5 text-amber-400" />
                            <span>Slide Deck (PPT)</span>
                          </button>
                        )}

                        {mediaStatus.hasVideo && (
                          <button
                            type="button"
                            onClick={() => setGuideTab('video')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
                              guideTab === 'video'
                                ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                                : 'text-slate-400 hover:text-red-300'
                            }`}
                          >
                            <Film className="w-3.5 h-3.5 text-red-400" />
                            <span>Video Walkthrough</span>
                          </button>
                        )}

                        {mediaStatus.hasPdf && (
                          <button
                            type="button"
                            onClick={() => setGuideTab('pdf')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
                              guideTab === 'pdf'
                                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                                : 'text-slate-400 hover:text-indigo-300'
                            }`}
                          >
                            <FileText className="w-3.5 h-3.5 text-indigo-400" />
                            <span>PDF Document</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setGuideTab('concept')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
                            guideTab === 'concept'
                              ? 'bg-slate-800 text-white shadow-sm border border-slate-700/80'
                              : 'text-slate-400 hover:text-white'
                          }`}
                          title="Collapse media player to read notes only"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Reading Notes Only</span>
                        </button>
                      </div>

                      <span className="text-[10px] text-slate-500 font-mono hidden sm:inline pr-2">
                        {guideTab === 'slides' ? '📊 Slides' : guideTab === 'video' ? '🎥 Video' : guideTab === 'pdf' ? '📄 PDF' : '📖 Pure Reading'}
                      </span>
                    </div>

                    {/* Active Media Player View */}
                    {guideTab === 'slides' && mediaStatus.hasSlides && (
                      <LectureMediaViewer
                        media={lesson.media}
                        legacyVideoUrl={lesson.videoUrl}
                        lesson={lesson}
                        lessonTitle={lesson.title}
                        trackTitle={track.title}
                        activeTab="slides"
                        className="w-full"
                      />
                    )}

                    {guideTab === 'video' && mediaStatus.hasVideo && (
                      <LectureMediaViewer
                        media={lesson.media}
                        legacyVideoUrl={lesson.videoUrl}
                        lesson={lesson}
                        lessonTitle={lesson.title}
                        trackTitle={track.title}
                        activeTab="video"
                        className="w-full"
                      />
                    )}

                    {guideTab === 'pdf' && mediaStatus.hasPdf && (
                      <LectureMediaViewer
                        media={lesson.media}
                        legacyVideoUrl={lesson.videoUrl}
                        lesson={lesson}
                        lessonTitle={lesson.title}
                        trackTitle={track.title}
                        activeTab="pdf"
                        className="w-full"
                      />
                    )}

                    {/* Collapsed notification when user picks 'Reading Notes Only' */}
                    {guideTab === 'concept' && (
                      <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs">
                        <span className="text-slate-400 flex items-center space-x-2">
                          {mediaStatus.hasSlides ? (
                            <>
                              <Presentation className="w-4 h-4 text-amber-400" />
                              <span>Lecture presentation attached</span>
                            </>
                          ) : mediaStatus.hasVideo ? (
                            <>
                              <Film className="w-4 h-4 text-red-400" />
                              <span>Video walkthrough attached</span>
                            </>
                          ) : (
                            <>
                              <FileText className="w-4 h-4 text-indigo-400" />
                              <span>PDF document attached</span>
                            </>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => setGuideTab(mediaStatus.hasSlides ? 'slides' : mediaStatus.hasVideo ? 'video' : 'pdf')}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition"
                        >
                          Expand Player
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </>
            );
          })()}

          {/* Real-World Analogy */}
          {lesson.analogy && (
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-indigo-950/40 via-slate-900 to-slate-900 border border-indigo-500/30 space-y-1">
              <div className="flex items-center space-x-1.5 text-indigo-300 text-[11px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Real-Life Analogy</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed italic">
                "{lesson.analogy}"
              </p>
            </div>
          )}

          {/* Step-by-Step Concept Explanation */}
          <div className="prose prose-invert prose-xs max-w-none text-slate-300 space-y-3 leading-relaxed">
            {lesson.explanationMarkdown.split('\n\n').map((paragraph, pIdx) => {
              if (paragraph.startsWith('### ')) {
                return (
                  <h3 key={pIdx} className="text-sm font-bold text-white mt-3 pb-1 border-b border-slate-800">
                    {paragraph.replace('### ', '')}
                  </h3>
                );
              }
              if (paragraph.startsWith('```')) {
                const lines = paragraph.split('\n');
                const codeBlock = lines.slice(1, -1).join('\n');
                return (
                  <pre key={pIdx} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs overflow-x-auto">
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

          {/* Worked Example with "Run Example" button */}
          {lesson.workedExample && (
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-300 flex items-center space-x-1.5">
                  <BookOpen className="w-4 h-4 text-indigo-400" />
                  <span>{lesson.workedExample.title}</span>
                </span>
                <button
                  onClick={() => handleRunWorkedExample()}
                  className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold flex items-center space-x-1 shadow transition"
                  title="Run this example in the console"
                >
                  <Play className="w-3 h-3 fill-white" />
                  <span>Run Example</span>
                </button>
              </div>

              <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-emerald-300 font-mono text-xs overflow-x-auto">
                <code>{lesson.workedExample.code}</code>
              </pre>

              <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  How it works:
                </span>
                <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {lesson.workedExample.explanation}
                </p>
              </div>

              <div className="text-[11px] text-slate-400 flex items-center space-x-2">
                <span className="font-semibold text-slate-500">Output:</span>
                <code className="text-amber-300 font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-[11px]">
                  {lesson.workedExample.expectedOutput}
                </code>
              </div>
            </div>
          )}

          {/* Additional Worked Examples (Added by Admins) */}
          {lesson.additionalExamples && lesson.additionalExamples.length > 0 && (
            <div className="space-y-3">
              {lesson.additionalExamples.map((ex, exIdx) => (
                <div key={exIdx} className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-300 flex items-center space-x-1.5">
                      <BookOpen className="w-4 h-4 text-cyan-400" />
                      <span>{ex.title || `Worked Example ${exIdx + 2}`}</span>
                    </span>
                    <button
                      onClick={() => handleRunWorkedExample(ex.code)}
                      className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold flex items-center space-x-1 shadow transition"
                      title="Run this example in the console"
                    >
                      <Play className="w-3 h-3 fill-white" />
                      <span>Run Example</span>
                    </button>
                  </div>

                  <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-emerald-300 font-mono text-xs overflow-x-auto">
                    <code>{ex.code}</code>
                  </pre>

                  {ex.explanation && (
                    <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        How it works:
                      </span>
                      <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                        {ex.explanation}
                      </p>
                    </div>
                  )}

                  {ex.expectedOutput && (
                    <div className="text-[11px] text-slate-400 flex items-center space-x-2">
                      <span className="font-semibold text-slate-500">Output:</span>
                      <code className="text-amber-300 font-mono bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-[11px]">
                        {ex.expectedOutput}
                      </code>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Common Mistakes */}
          {lesson.commonMistakes && lesson.commonMistakes.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-1.5">
              <span className="text-xs font-bold text-amber-300 flex items-center space-x-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>Common Gotchas to Avoid</span>
              </span>
              <ul className="space-y-1 text-xs text-amber-200/90 leading-relaxed">
                {lesson.commonMistakes.map((m, mIdx) => (
                  <li key={mIdx} className="flex items-start space-x-1.5">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* ========================================= */}
          {/* YOUR MISSION (The Practice Checklist)     */}
          {/* ========================================= */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-900 border-2 border-indigo-500/40 space-y-3 shadow-lg">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>🎯 Your Mission Checklist</span>
            </h4>
            
            <div className="space-y-2 text-xs text-slate-200">
              {lesson.exerciseSteps ? (
                lesson.exerciseSteps.map((step, sIdx) => (
                  <div key={sIdx} className="flex items-start space-x-2.5">
                    <span className="w-4 h-4 rounded-full bg-indigo-600 text-white font-mono text-[10px] flex items-center justify-center shrink-0 mt-0.5 font-bold">
                      {sIdx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-300 leading-relaxed">
                  Write your solution in the code editor on the right and click "Check Answer"!
                </p>
              )}
            </div>
          </div>

          {/* Hints Accordion */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 flex items-center space-x-1.5">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <span>Need a Hint? ({unlockedHints}/{lesson.hints.length})</span>
              </span>

              {unlockedHints < lesson.hints.length && (
                <button
                  onClick={() => setUnlockedHints(h => h + 1)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 underline font-medium"
                >
                  Unlock Hint {unlockedHints + 1}
                </button>
              )}
            </div>

            {unlockedHints > 0 && (
              <div className="space-y-1.5">
                {lesson.hints.slice(0, unlockedHints).map((hint, hIdx) => {
                  const tierLabels = [
                    'Tier 1: Concept Nudge',
                    'Tier 2: Syntax Blueprint',
                    'Tier 3: Step-by-Step Guidance'
                  ];
                  const label = tierLabels[hIdx] || `Hint ${hIdx + 1}`;
                  return (
                    <div
                      key={hIdx}
                      className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs leading-relaxed whitespace-pre-line"
                    >
                      <strong className="text-amber-300 block mb-0.5">{label}</strong>
                      <div>{hint}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Solution Reveal */}
          <div className="pt-1 flex items-center justify-between text-xs text-slate-500">
            <span>Completely stuck?</span>
            {showSolutionConfirm ? (
              <div className="flex items-center space-x-2">
                <span className="text-rose-400">Reveal solution into editor?</span>
                <button
                  onClick={handleShowSolution}
                  className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-medium"
                >
                  Yes
                </button>
                <button
                  onClick={() => setShowSolutionConfirm(false)}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowSolutionConfirm(true)}
                className="hover:text-slate-300 transition underline"
              >
                Reveal Solution
              </button>
            )}
          </div>

          {/* Next Lesson Celebration Banner */}
          {allTestsPassed && nextLesson && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border border-emerald-500/40 space-y-2.5 shadow-xl animate-in fade-in duration-300">
              <div className="flex items-center space-x-2 text-emerald-300 text-xs font-bold">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>
                  {needsModuleCheckpoint
                    ? `Module Complete! Ready for ${moduleCheckpoint?.title}`
                    : 'Awesome work! You passed this lesson!'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {needsModuleCheckpoint ? (
                  <>
                    Click submit below to record <strong>+{lesson.xp} XP</strong> and take the{' '}
                    <strong>{moduleCheckpoint?.title}</strong> assessment before advancing to {nextLesson.title}.
                  </>
                ) : (
                  <>
                    Ready to advance? Click submit below to record <strong>+{lesson.xp} XP</strong> and unlock {nextLesson.title}.
                  </>
                )}
              </p>
              <button
                onClick={handleSubmitAndProceed}
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg shadow-emerald-600/30 transition transform hover:scale-[1.01]"
              >
                <span>
                  {needsModuleCheckpoint
                    ? `Submit & Start Module Assessment (+${lesson.xp} XP)`
                    : `Submit & Continue to ${nextLesson.title} (+${lesson.xp} XP)`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Full Course Finished: Certificate Claim Banner */}
          {allTestsPassed && !nextLesson && onClaimCertificate && (
            <div className="p-5 rounded-xl bg-gradient-to-r from-amber-950 via-slate-900 to-yellow-950 border border-amber-500/50 space-y-3 shadow-2xl animate-in fade-in duration-300">
              <div className="flex items-center space-x-2 text-amber-300 text-xs font-bold">
                <Award className="w-5 h-5 text-amber-400" />
                <span>Course Completed! You Earned a Verified Certificate!</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                You have solved every lesson and test in <strong>{track.title}</strong>! Click submit to lock in your XP and claim your Certificate of Mastery.
              </p>
              <button
                onClick={handleSubmitAndProceed}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-extrabold text-xs flex items-center justify-center space-x-2 shadow-lg shadow-amber-500/30 transition transform hover:scale-[1.01]"
              >
                <Award className="w-4 h-4" />
                <span>Submit & Claim Certificate (+{lesson.xp} XP)</span>
              </button>
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: CODE EDITOR & OUTPUT CONSOLE                */}
        {/* ========================================================= */}
        <div className="lg:col-span-7 lg:h-full flex flex-col lg:overflow-hidden p-3 gap-3 bg-slate-950">
          {/* Top: Monaco Code Editor */}
          <div className="flex-1 min-h-[340px]">
            <CodeEditor
              code={code}
              onChange={handleCodeChange}
              language={lesson.language}
              onRun={handleRun}
              onVerify={handleVerify}
              onSubmitAndProceed={handleSubmitAndProceed}
              isReadyToSubmit={isReadyToSubmit}
              submitLabel={
                needsModuleCheckpoint
                  ? `Submit & Start Assessment (+${lesson.xp} XP)`
                  : nextLesson
                  ? `Submit & Next (+${lesson.xp} XP)`
                  : `Submit & Claim Certificate (+${lesson.xp} XP)`
              }
              onReset={handleReset}
              isRunning={isRunning}
              isVerifying={isVerifying}
              hasTests={lesson.testCases.length > 0}
            />
          </div>

          {/* Prominent Submit Bar right above console when tests pass */}
          {isReadyToSubmit && (
            <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border border-emerald-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center space-x-1.5">
                    <span>All Tests Passed! Outstanding Work!</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">
                      +{lesson.xp} XP Ready
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Press Submit to record your XP and advance to the next part.
                  </div>
                </div>
              </div>

              <button
                onClick={handleSubmitAndProceed}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 hover:from-emerald-400 hover:to-teal-400 text-white font-extrabold text-xs flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/30 transition transform hover:scale-[1.02] active:scale-[0.98] shrink-0"
              >
                <span>
                  {needsModuleCheckpoint
                    ? 'Submit & Start Module Assessment'
                    : nextLesson
                    ? 'Submit & Next Lesson'
                    : 'Submit & Claim Certificate'}{' '}
                  (+{lesson.xp} XP)
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Bottom: Console & Test Runner Output */}
          <div className="h-[260px] min-h-[220px]">
            <OutputPanel
              language={lesson.language}
              executionResult={executionResult}
              testResults={testResults}
              onClearConsole={() => setExecutionResult(null)}
              schemas={schemas}
            />
          </div>
        </div>
      </div>
      )}

      {/* Module Checkpoint Assessment Modal triggered automatically at module completion */}
      <CourseQuizModal
        isOpen={isCheckpointModalOpen}
        quiz={pendingCheckpointQuiz}
        continueButtonLabel={nextLesson ? `Continue to ${nextLesson.title}` : undefined}
        onContinueAfterQuiz={() => {
          setIsCheckpointModalOpen(false);
          setPendingCheckpointQuiz(null);
          onStatsUpdate(ProgressStorage.getStats());
          if (nextLesson) {
            onNavigateLesson(nextLesson.id);
          }
        }}
        onClose={() => {
          setIsCheckpointModalOpen(false);
          setPendingCheckpointQuiz(null);
          onStatsUpdate(ProgressStorage.getStats());
        }}
      />
    </div>
  );
};
