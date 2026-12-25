import React, { useEffect, useState } from 'react';
import {
  Lock,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Award,
  Zap,
  ArrowRight,
  LogIn,
  Crown,
} from 'lucide-react';
import { Track, Lesson } from '../../types';
import { FounderStats, User } from '../../types/auth';
import { PaymentService } from '../../services/paymentService';
import { PRICING_CATALOG } from '../../config/pricing';

interface CoursePaywallLockProps {
  track: Track;
  lesson: Lesson;
  lessonIndex: number;
  currentUser: User | null;
  onOpenAuth: (config?: any) => void;
  onCourseUnlocked: (trackId: string) => void;
}

export const CoursePaywallLock: React.FC<CoursePaywallLockProps> = ({
  track,
  lesson,
  lessonIndex,
  currentUser,
  onOpenAuth,
  onCourseUnlocked,
}) => {
  const [loading, setLoading] = useState(false);
  const [withAllProjects, setWithAllProjects] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [founder, setFounder] = useState<FounderStats | null>(null);

  const totalTopics = track.lessons.length;
  const remainingTopics = Math.max(1, totalTopics - PRICING_CATALOG.freePreviewTopics);

  useEffect(() => {
    PaymentService.fetchPaymentConfig()
      .then((cfg) => setFounder(cfg.founder))
      .catch(() => {});
  }, []);

  const handleCheckout = (mode: 'single' | 'all_access') => {
    setErrorMessage(null);

    if (!currentUser) {
      onOpenAuth({
        title: 'Sign In to Unlock Lifetime Access',
        desc: `Sign in with Google or GitHub to link your purchase of "${track.title}" to your account, sync progress across devices, and download your official payment receipt.`,
        pendingCheckoutTrack: track,
      });
      return;
    }

    setLoading(true);
    if (mode === 'all_access') {
      PaymentService.openProductCheckout({
        productCode: 'all_access',
        itemId: 'all',
        description: founder?.founderActive
          ? 'DevForge All-Access Founder Pass (All 20 Courses + 39 Projects)'
          : 'DevForge All-Access Pass (All 20 Courses + 39 Projects)',
        currentUser,
        onSuccess: () => {
          setLoading(false);
          onCourseUnlocked('all');
        },
        onError: (err) => {
          setLoading(false);
          setErrorMessage(err);
        },
      });
      return;
    }

    PaymentService.openCheckout({
      track,
      withAllProjects,
      currentUser,
      onSuccess: () => {
        setLoading(false);
        onCourseUnlocked(track.id);
      },
      onError: (err) => {
        setLoading(false);
        setErrorMessage(err);
      },
    });
  };

  const singlePrice = withAllProjects
    ? PRICING_CATALOG.singleCourseWithProjectsTotalInr
    : PRICING_CATALOG.singleCourseInr;
  const allAccessPrice = founder?.allAccessPriceInr ?? PRICING_CATALOG.allAccessFounderInr;
  const founderActive = founder ? founder.founderActive : true;

  return (
    <div className="h-full flex items-center justify-center p-4 sm:p-6 bg-slate-950 font-sans selection:bg-indigo-500 selection:text-white overflow-y-auto">
      <div className="w-full max-w-xl rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-950 border border-indigo-500/30 p-6 sm:p-8 shadow-2xl space-y-5 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>Lifetime Access Required</span>
          </div>

          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
            Topic {lessonIndex + 1} of {totalTopics}
          </span>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
            Unlock {track.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Topics 1–{PRICING_CATALOG.freePreviewTopics} are free. Unlock all{' '}
            <strong className="text-indigo-300 font-semibold">{totalTopics} topics</strong> ({remainingTopics} more),{' '}
            this track&rsquo;s guided projects, and 1 certification exam attempt with a single one-time payment.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-start space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span className="text-slate-200">
              <strong>All {totalTopics} Topics</strong> &amp; Interactive Exercises
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-start space-x-2.5">
            <Award className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span className="text-slate-200">
              <strong>1 Exam Attempt</strong> &amp; Completion Certificate
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-start space-x-2.5">
            <Zap className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span className="text-slate-200">
              <strong>Track Guided Projects</strong> Included in Course Pass
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-start space-x-2.5">
            <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <span className="text-slate-200">
              <strong>7-Day Refund</strong> if under 20% completed
            </span>
          </div>
        </div>

        <label className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/40 cursor-pointer transition text-xs">
          <input
            type="checkbox"
            checked={withAllProjects}
            onChange={(e) => setWithAllProjects(e.target.checked)}
            className="mt-0.5 rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-indigo-500"
          />
          <div className="flex-1">
            <div className="font-bold text-white flex items-center justify-between gap-2">
              <span>Add All 39 Guided Projects</span>
              <span className="font-mono text-emerald-400">+₹{PRICING_CATALOG.singleCourseWithProjectsAddonInr}</span>
            </div>
            <p className="text-slate-400 mt-0.5">
              Unlock every guided project across all languages alongside this course (₹{PRICING_CATALOG.singleCourseWithProjectsTotalInr} total).
            </p>
          </div>
        </label>

        <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-900 border border-indigo-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-indigo-300 font-semibold">
              {withAllProjects ? 'Course + All Projects Bundle' : 'Single Course Lifetime Pass'}
            </span>
            <div className="flex items-baseline space-x-2 mt-0.5">
              <span className="text-3xl font-extrabold text-white font-mono">
                ₹{singlePrice}
              </span>
              <span className="text-xs text-slate-400">one-time INR payment</span>
            </div>
          </div>
          <span className="text-[11px] text-slate-400">
            Any 2 courses: ₹{PRICING_CATALOG.twoCoursesInr}
          </span>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {errorMessage}
          </div>
        )}

        <div className="space-y-2.5">
          <button
            onClick={() => handleCheckout('single')}
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-extrabold text-sm flex items-center justify-center space-x-2 shadow-xl shadow-indigo-600/30 transition disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 fill-white" />
            <span>
              {loading
                ? 'Opening Secure Checkout...'
                : !currentUser
                ? `Sign In to Unlock — ₹${singlePrice}`
                : `Unlock Course — ₹${singlePrice}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleCheckout('all_access')}
            disabled={loading}
            className="w-full py-2.5 px-5 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-amber-500/30 text-amber-200 font-bold text-xs flex items-center justify-between gap-2 transition disabled:opacity-50"
          >
            <span className="flex items-center gap-2">
              <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                {founderActive
                  ? `All-Access Founder Pass (20 Courses + 39 Projects) — ₹${allAccessPrice}`
                  : `All-Access Pass (20 Courses + 39 Projects) — ₹${allAccessPrice}`}
              </span>
            </span>
            {founderActive && founder && (
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px]">
                {founder.founderSpotsLeft}/{founder.founderLimit} left
              </span>
            )}
          </button>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
            <span>Razorpay • UPI, Cards, NetBanking • Upgrade within 30 days (+₹300)</span>
            {!currentUser && (
              <button
                onClick={() => onOpenAuth()}
                className="text-indigo-400 hover:text-indigo-300 underline font-medium flex items-center space-x-1"
              >
                <LogIn className="w-3 h-3" />
                <span>Already purchased? Sign in</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
