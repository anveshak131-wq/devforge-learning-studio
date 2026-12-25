import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Play,
  Search,
  BookOpen,
  Sparkles,
  ChevronRight,
  Crown,
  Layers,
  X,
} from 'lucide-react';
import { Track, UserStats } from '../../types';
import { FounderStats, UpgradeEligibility, User } from '../../types/auth';
import { CourseStorageService } from '../../services/courseStorageService';
import { AuthService } from '../../services/authService';
import { PaymentService } from '../../services/paymentService';
import { ProgressStorage } from '../../services/progressStorage';
import { PRICING_CATALOG } from '../../config/pricing';
import { LanguageIcon } from '../common/LanguageIcon';

interface TracksCatalogViewProps {
  userStats: UserStats;
  currentUser?: User | null;
  onSelectLesson: (trackSlug: string, lessonId: string) => void;
  onSelectTrack: (trackSlug: string) => void;
  onOpenPlacementQuiz: () => void;
  onOpenAuth?: (cfg?: any) => void;
  onUserUpdated?: (user: User) => void;
}

export const TracksCatalogView: React.FC<TracksCatalogViewProps> = ({
  userStats,
  currentUser = null,
  onSelectLesson,
  onSelectTrack,
  onOpenPlacementQuiz,
  onOpenAuth,
  onUserUpdated,
}) => {
  const [tracks, setTracks] = useState<Track[]>(() => CourseStorageService.getTracks());
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [founder, setFounder] = useState<FounderStats | null>(null);
  const [upgradeEligibility, setUpgradeEligibility] = useState<UpgradeEligibility | null>(null);
  const [bundlePickerOpen, setBundlePickerOpen] = useState(false);
  const [twoSelectedIds, setTwoSelectedIds] = useState<string[]>([]);
  const [checkoutBusy, setCheckoutBusy] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = CourseStorageService.subscribe(() => {
      setTracks(CourseStorageService.getTracks());
    });
    PaymentService.fetchPaymentConfig()
      .then((cfg) => {
        setFounder(cfg.founder);
        setUpgradeEligibility(cfg.upgradeEligibility);
      })
      .catch(() => {});
    return unsub;
  }, [currentUser?.id]);

  const totalAllLessons = tracks.reduce((sum, t) => sum + t.lessons.length, 0);
  const hasAllAccess = PaymentService.isCoursePurchased('all', currentUser);
  const allAccessPrice = founder?.allAccessPriceInr ?? PRICING_CATALOG.allAccessFounderInr;

  const launchAllAccessCheckout = (mode: 'all_access' | 'upgrade_single_to_all' | 'upgrade_two_to_all') => {
    setCheckoutError(null);
    if (!currentUser) {
      onOpenAuth?.({
        title: 'Sign In to Unlock All-Access',
        desc: `Sign in to link your lifetime All-Access Pass (${tracks.length} courses + 39 projects) and official payment receipt.`,
      });
      return;
    }
    setCheckoutBusy(mode);
    PaymentService.openProductCheckout({
      productCode: mode,
      itemId: 'all',
      currentUser,
      onSuccess: (_pid, _rcp, updatedUser) => {
        setCheckoutBusy(null);
        if (updatedUser) onUserUpdated?.(updatedUser);
      },
      onError: (err) => {
        setCheckoutBusy(null);
        setCheckoutError(err);
      },
    });
  };

  const launchTwoCourseCheckout = () => {
    setCheckoutError(null);
    if (twoSelectedIds.length !== 2) {
      setCheckoutError('Select exactly 2 courses for the ₹349 Two-Course Bundle.');
      return;
    }
    if (!currentUser) {
      onOpenAuth?.({
        title: 'Sign In to Unlock Your 2-Course Bundle',
        desc: 'Sign in so both selected courses and their guided projects are linked permanently to your account.',
      });
      return;
    }
    setCheckoutBusy('two_courses');
    PaymentService.openProductCheckout({
      productCode: 'two_courses',
      itemId: twoSelectedIds.join(','),
      selectedCourses: twoSelectedIds,
      description: `Any 2 Courses Bundle (${twoSelectedIds.join(' + ')}) — ₹${PRICING_CATALOG.twoCoursesInr}`,
      currentUser,
      onSuccess: (_pid, _rcp, updatedUser) => {
        setCheckoutBusy(null);
        setBundlePickerOpen(false);
        if (updatedUser) onUserUpdated?.(updatedUser);
      },
      onError: (err) => {
        setCheckoutBusy(null);
        setCheckoutError(err);
      },
    });
  };

  const toggleTwoCourse = (trackId: string) => {
    setTwoSelectedIds((prev) => {
      if (prev.includes(trackId)) return prev.filter((id) => id !== trackId);
      if (prev.length >= 2) return [prev[1], trackId];
      return [...prev, trackId];
    });
  };

  const categories = [
    { id: 'all', label: 'All Tracks', count: tracks.length },
    { id: 'web', label: 'Web & Frontend', languages: ['javascript', 'typescript', 'react', 'html', 'css', 'nodejs'] },
    { id: 'data', label: 'Data Science & AI', languages: ['python', 'r', 'sql'] },
    { id: 'systems', label: 'Systems & Cloud', languages: ['cpp', 'java', 'golang', 'rust', 'cloud', 'docker', 'bash'] },
    { id: 'cs', label: 'Computer Science & Security', languages: ['dsa', 'git', 'python'] },
  ];

  const filteredTracks = tracks.filter((t) => {
    if (selectedCategory !== 'all') {
      const cat = categories.find((c) => c.id === selectedCategory);
      if (cat?.languages && !cat.languages.includes(t.language) && !cat.languages.includes(t.id)) {
        return false;
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        (t.description?.toLowerCase().includes(q) ?? false) ||
        t.language.toLowerCase().includes(q)
      );
    }

    return true;
  });

  return (
    <div className="min-h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-3.5rem)] overflow-y-auto bg-slate-950 p-4 sm:p-6 md:p-8 space-y-6 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Banner */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-white tracking-tight">
                Interactive Career Curriculum
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold">
                {totalAllLessons.toLocaleString()} Topics Across {tracks.length} Dedicated Courses
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Topics 1–3 are free in every track. Unlock any single course for ₹{PRICING_CATALOG.singleCourseInr}, any 2 courses for ₹{PRICING_CATALOG.twoCoursesInr}, or get All-Access ({tracks.length} courses + 39 projects).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto shrink-0">
            <button
              onClick={onOpenPlacementQuiz}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center space-x-2 transition shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Diagnostic Placement Quiz</span>
            </button>
          </div>
        </div>

        {/* Locked Pricing & Bundles Bar */}
        {!hasAllAccess && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-amber-950/20 border border-indigo-500/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-bold">
                  <Crown className="w-3 h-3" />
                  {founder?.founderActive !== false
                    ? `Founder All-Access ₹${allAccessPrice} (${founder ? `${founder.founderSpotsLeft}/${founder.founderLimit}` : '100/100'} spots left, then ₹${PRICING_CATALOG.allAccessRegularInr})`
                    : `All-Access Pass — ₹${allAccessPrice}`}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  Single Course ₹{PRICING_CATALOG.singleCourseInr} (incl. track projects + 1 exam)
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Save more with Any 2 Courses (₹{PRICING_CATALOG.twoCoursesInr}) or upgrade within 30 days (+₹{PRICING_CATALOG.upgradeSingleToAllInr} / +₹{PRICING_CATALOG.upgradeTwoToAllInr}). 7-day &lt;20% refund guarantee.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {upgradeEligibility?.canUpgradeFromTwo ? (
                <button
                  onClick={() => launchAllAccessCheckout('upgrade_two_to_all')}
                  disabled={checkoutBusy !== null}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition disabled:opacity-50"
                >
                  {checkoutBusy === 'upgrade_two_to_all'
                    ? 'Opening...'
                    : `30-Day Upgrade to All-Access — +₹${PRICING_CATALOG.upgradeTwoToAllInr}`}
                </button>
              ) : upgradeEligibility?.canUpgradeFromSingle ? (
                <button
                  onClick={() => launchAllAccessCheckout('upgrade_single_to_all')}
                  disabled={checkoutBusy !== null}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition disabled:opacity-50"
                >
                  {checkoutBusy === 'upgrade_single_to_all'
                    ? 'Opening...'
                    : `30-Day Upgrade to All-Access — +₹${PRICING_CATALOG.upgradeSingleToAllInr}`}
                </button>
              ) : (
                <>
                  <button
                    onClick={() => setBundlePickerOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-indigo-500/40 text-indigo-200 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Layers className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Any 2 Courses — ₹{PRICING_CATALOG.twoCoursesInr}</span>
                  </button>
                  <button
                    onClick={() => launchAllAccessCheckout('all_access')}
                    disabled={checkoutBusy !== null}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-amber-500/20 transition disabled:opacity-50"
                  >
                    <Crown className="w-3.5 h-3.5" />
                    <span>
                      {checkoutBusy === 'all_access' ? 'Opening...' : `All-Access — ₹${allAccessPrice}`}
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {checkoutError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
            <span>{checkoutError}</span>
            <button onClick={() => setCheckoutError(null)} className="underline text-rose-200">Dismiss</button>
          </div>
        )}

        {/* Category Pills Filter */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 max-w-full scrollbar-thin scrollbar-thumb-slate-800">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Global Search across courses */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={`Search ${tracks.length} courses (e.g., Python, SQL, Modern C++, Kubernetes, R, Docker, React, DSA)...`}
          className="w-full bg-slate-900/90 text-sm text-white placeholder-slate-500 rounded-xl pl-10 pr-10 py-2.5 border border-slate-800 focus:outline-none focus:border-indigo-500 shadow-inner"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-sm"
          >
            ✕
          </button>
        )}
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTracks.map((track) => {
          const earnedCertTrackIds = new Set(
            AuthService.getUserCertificates().map((c) => String(c.trackId || '').toLowerCase())
          );
          const stats = ProgressStorage.getTrackCompletionStats(track, userStats, earnedCertTrackIds);
          const completedCount = stats.completedCount;
          const progressPercent = stats.progressPercent;
          const isDone = stats.isGraduated;
          const nextLesson = stats.nextLesson;
          const isOwned = PaymentService.isCoursePurchased(track.id, currentUser);

          return (
            <div
              key={track.id}
              className="rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/80 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-xl hover:shadow-indigo-500/5 group"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${track.color} p-[1px] shadow-lg group-hover:scale-105 transition transform`}>
                    <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center">
                      <LanguageIcon language={track.language} className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 flex-wrap gap-y-1 justify-end">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border ${
                        isOwned
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {isOwned ? 'Unlocked' : `₹${PRICING_CATALOG.singleCourseInr} Pass`}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-300 text-[10px] font-mono font-bold uppercase tracking-wider">
                      {track.lessons.length} Topics
                    </span>
                    {isDone && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Completed</span>
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h2
                    onClick={() => onSelectTrack(track.slug)}
                    className="text-lg font-bold text-white group-hover:text-indigo-300 transition cursor-pointer"
                  >
                    {track.title}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {track.description || track.tagline}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-400">Progress</span>
                    <span className="text-indigo-400 font-bold">{completedCount} / {track.lessons.length} ({progressPercent}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${track.color}`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-950/70 border-t border-slate-800/60 flex items-center justify-between gap-3">
                <button
                  onClick={() => onSelectTrack(track.slug)}
                  className="text-xs font-semibold text-slate-300 hover:text-white transition flex items-center space-x-1 group/link"
                >
                  <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                  <span>View Syllabus</span>
                  <ChevronRight className="w-3 h-3 transition transform group-hover/link:translate-x-0.5" />
                </button>

                <button
                  onClick={() => onSelectLesson(track.slug, nextLesson.id)}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-indigo-600/30 transition transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Play className="w-3 h-3 fill-white" />
                  <span>{completedCount > 0 ? 'Resume' : 'Start'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Any 2 Courses Bundle Picker Modal */}
      {bundlePickerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBundlePickerOpen(false);
          }}
        >
          <div className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-indigo-500/40 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <div>
                <h2 className="text-base font-extrabold text-white">
                  Choose Any 2 Courses Bundle — ₹{PRICING_CATALOG.twoCoursesInr}
                </h2>
                <p className="text-xs text-slate-400">
                  Includes all topics, matching guided projects, and exam access for both selected tracks.
                </p>
              </div>
              <button
                onClick={() => setBundlePickerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                aria-label="Close bundle selector"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {tracks.map((t) => {
                const alreadyOwned = PaymentService.isCoursePurchased(t.id, currentUser);
                const selected = twoSelectedIds.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={alreadyOwned}
                    onClick={() => toggleTwoCourse(t.id)}
                    className={`p-3 rounded-xl border text-left text-xs transition flex items-center justify-between gap-2 ${
                      alreadyOwned
                        ? 'bg-slate-950/40 border-slate-800 text-slate-500 cursor-not-allowed'
                        : selected
                        ? 'bg-indigo-600/20 border-indigo-400 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <span className="font-semibold truncate">{t.title}</span>
                    <span className="font-mono text-[10px] shrink-0">
                      {alreadyOwned ? 'Owned' : selected ? 'Selected' : `${t.lessons.length}T`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="px-5 py-4 border-t border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-slate-300 font-mono">
                Selected ({twoSelectedIds.length}/2): {twoSelectedIds.join(', ') || 'None'}
              </span>
              <button
                type="button"
                onClick={launchTwoCourseCheckout}
                disabled={twoSelectedIds.length !== 2 || checkoutBusy === 'two_courses'}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold disabled:opacity-50"
              >
                {checkoutBusy === 'two_courses'
                  ? 'Opening Checkout...'
                  : `Unlock 2 Courses — ₹${PRICING_CATALOG.twoCoursesInr}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
