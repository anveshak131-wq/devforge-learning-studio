import React, { useState, useEffect } from 'react';
import { 
  Code2, 
  Flame, 
  BookOpen, 
  Layers, 
  Sparkles, 
  FileCode2,
  GitFork,
  Brain,
  Award,
  CreditCard,
  Trophy,
  ShieldCheck,
  User as UserIcon,
  LogOut,
  ChevronDown,
  LogIn,
  Compass,
  Bug,
  Network,
  Zap,
  Menu,
  X
} from 'lucide-react';
import { UserStats } from '../../types';
import { User as UserType } from '../../types/auth';
import { ProgressStorage } from '../../services/progressStorage';
import { AuthService } from '../../services/authService';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, payload?: any) => void;
  userStats: UserStats;
  currentUser: UserType | null;
  onOpenFlashcards: () => void;
  onOpenPlacementQuiz: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  userStats,
  currentUser,
  onOpenFlashcards,
  onOpenPlacementQuiz,
  onOpenAuth,
  onLogout
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const levelInfo = ProgressStorage.getLevelInfo(userStats.xp);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileDropdownOpen(false);
        setToolsDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleMobileNavigate = (view: string, payload?: any) => {
    setMobileMenuOpen(false);
    setToolsDropdownOpen(false);
    setProfileDropdownOpen(false);
    onNavigate(view, payload);
  };

  const handleLogoClick = () => {
    setMobileMenuOpen(false);
    onNavigate('dashboard');
  };

  return (
    <>
    <header className="h-14 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-3 sm:px-4 flex items-center justify-between gap-2 z-30 select-none print:hidden">
      {/* Brand & Main Navigation */}
      <div className="flex items-center space-x-2.5 sm:space-x-6 min-w-0">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={handleLogoClick}
          className="flex items-center space-x-2.5 group text-left min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded-lg"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-[1px] shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition">
            <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center">
              <Code2 className="w-5 h-5 text-indigo-400 group-hover:text-cyan-300 transition" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-base text-white tracking-tight">DevForge</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Academy
              </span>
            </div>
            <p className="text-[10px] text-slate-400 -mt-0.5 hidden sm:block">Learn to Code with Ease</p>
          </div>
        </button>

        {/* Core Navigation Tabs (Simple & Frictionless) */}
        <nav className="hidden md:flex items-center space-x-1">
          <button
            onClick={() => onNavigate('dashboard')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 ${
              currentView === 'dashboard'
                ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>

          <button
            onClick={() => onNavigate('tracks')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 ${
              currentView === 'tracks' || currentView === 'course-detail' || currentView === 'lesson'
                ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Courses</span>
          </button>

          <button
            onClick={() => onNavigate('projects')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 ${
              currentView === 'projects' || currentView === 'project-milestone'
                ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Projects</span>
          </button>

          <button
            onClick={() => onNavigate('daily')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 ${
              currentView === 'daily'
                ? 'bg-slate-800 text-amber-400 border border-slate-700'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>Daily Sprint</span>
          </button>

          <button
            onClick={() => onNavigate('playground')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 ${
              currentView === 'playground'
                ? 'bg-slate-800 text-indigo-400 border border-slate-700'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Playground</span>
          </button>

          <button
            onClick={() => onNavigate('vault')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 ${
              currentView === 'vault'
                ? 'bg-slate-800 text-amber-400 border border-slate-700'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Certificates</span>
          </button>

          <button
            onClick={() => onNavigate('leaderboard')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 ${
              currentView === 'leaderboard'
                ? 'bg-slate-800 text-amber-400 border border-slate-700'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Leaderboard</span>
          </button>

          {/* Extra Study Tools Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setToolsDropdownOpen(!toolsDropdownOpen)}
              aria-expanded={toolsDropdownOpen}
              aria-haspopup="menu"
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 flex items-center space-x-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <Compass className="w-3.5 h-3.5 text-indigo-400" />
              <span>Tools</span>
              <ChevronDown className="w-3 h-3 ml-0.5" />
            </button>

            {toolsDropdownOpen && (
              <div 
                role="menu"
                className="absolute left-0 mt-1.5 w-56 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-1 z-50 text-xs"
                onMouseLeave={() => setToolsDropdownOpen(false)}
              >
                <button
                  onClick={() => { setToolsDropdownOpen(false); onNavigate('bughunter'); }}
                  className="w-full px-3.5 py-2 text-left text-slate-300 hover:text-white hover:bg-slate-800 flex items-center space-x-2"
                >
                  <Bug className="w-4 h-4 text-rose-400" />
                  <div>
                    <div className="font-semibold text-white">Bug Hunter Arena</div>
                    <div className="text-[10px] text-slate-400">PR debugging & regression fixes</div>
                  </div>
                </button>
                <button
                  onClick={() => { setToolsDropdownOpen(false); onNavigate('system-design'); }}
                  className="w-full px-3.5 py-2 text-left text-slate-300 hover:text-white hover:bg-slate-800 flex items-center space-x-2"
                >
                  <Network className="w-4 h-4 text-indigo-400" />
                  <div>
                    <div className="font-semibold text-white">System Design Studio</div>
                    <div className="text-[10px] text-slate-400">Traffic surge & cloud simulator</div>
                  </div>
                </button>
                <button
                  onClick={() => { setToolsDropdownOpen(false); onNavigate('study'); }}
                  className="w-full px-3.5 py-2 text-left text-slate-300 hover:text-white hover:bg-slate-800 flex items-center space-x-2"
                >
                  <BookOpen className="w-4 h-4 text-emerald-400" />
                  <div>
                    <div className="font-semibold text-white">Study Center</div>
                    <div className="text-[10px] text-slate-400">Cheat sheets & flashcards</div>
                  </div>
                </button>
                <div className="h-px bg-slate-800 my-1" />
                <button
                  onClick={() => { setToolsDropdownOpen(false); onNavigate('roadmap'); }}
                  className="w-full px-3.5 py-2 text-left text-slate-300 hover:text-white hover:bg-slate-800 flex items-center space-x-2"
                >
                  <GitFork className="w-4 h-4 text-cyan-400" />
                  <span>Skill Tree Roadmap</span>
                </button>
                <button
                  onClick={() => { setToolsDropdownOpen(false); onOpenPlacementQuiz(); }}
                  className="w-full px-3.5 py-2 text-left text-slate-300 hover:text-white hover:bg-slate-800 flex items-center space-x-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Placement Quiz</span>
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Right: Metrics & Account */}
      <div className="flex items-center space-x-2 shrink-0">
        {/* Streak */}
        <button 
          type="button"
          onClick={() => handleMobileNavigate('daily')}
          aria-label={`${userStats.streakDays} day streak — open Daily Sprint`}
          className="cursor-pointer flex items-center space-x-1 px-2 sm:px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium hover:bg-amber-500/20 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          title="Daily Learning Streak - Click to solve Today's Sprint!"
        >
          <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
          <span className="hidden xs:inline sm:inline">{userStats.streakDays}d</span>
          <span className="hidden md:inline">Streak</span>
        </button>

        {/* Level and XP */}
        <button 
          type="button"
          onClick={() => handleMobileNavigate('leaderboard')}
          aria-label={`Level ${levelInfo.level}, ${userStats.xp} XP — open Leaderboard`}
          className="cursor-pointer hidden sm:flex items-center space-x-2 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/80 hover:border-indigo-500/40 transition group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          title={`${userStats.xp} XP total. Click to view Global Leaderboard!`}
        >
          <div className="w-5 h-5 rounded bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-[10px] font-bold text-indigo-300">
            L{levelInfo.level}
          </div>
          <div className="text-left">
            <div className="flex items-center justify-between text-[10px] leading-tight space-x-1.5">
              <span className="font-semibold text-slate-200 group-hover:text-indigo-300 transition truncate max-w-[80px]">
                {levelInfo.title.split(' ')[0]}
              </span>
              <span className="text-amber-400 font-mono font-medium">{userStats.xp} XP</span>
            </div>
            <div className="w-16 h-1 bg-slate-700 rounded-full mt-0.5 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </button>

        {/* User Account / Sign In */}
        {currentUser ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              aria-expanded={profileDropdownOpen}
              aria-label="Open account menu"
              className="flex items-center space-x-2 p-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:border-indigo-500/50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.fullName}
                className="w-6 h-6 rounded-md bg-slate-950"
              />
              <span className="text-xs font-semibold text-white hidden md:inline truncate max-w-[100px]">
                {currentUser.fullName.split(' ')[0]}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-1.5 z-50 text-xs">
                <div className="px-3.5 py-2 border-b border-slate-800">
                  <p className="font-bold text-white truncate">{currentUser.fullName}</p>
                  <p className="text-[10px] text-slate-400 truncate">{currentUser.email}</p>
                  {currentUser.hasPromoAccess && (
                    <span className="mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider inline-flex items-center space-x-1">
                      <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                      <span>VIP Promotional Scholar</span>
                    </span>
                  )}
                </div>
                <button
                  onClick={() => { setProfileDropdownOpen(false); onNavigate('vault'); }}
                  className="w-full px-3.5 py-2 text-left text-slate-300 hover:text-white hover:bg-slate-800 flex items-center space-x-2"
                >
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>My Certificates</span>
                </button>
                <button
                  onClick={() => { setProfileDropdownOpen(false); onNavigate('purchases'); }}
                  className="w-full px-3.5 py-2 text-left text-slate-300 hover:text-white hover:bg-slate-800 flex items-center space-x-2"
                >
                  <CreditCard className="w-4 h-4 text-indigo-400" />
                  <span>My Purchases &amp; Receipts</span>
                </button>
                <button
                  onClick={() => { setProfileDropdownOpen(false); onNavigate('leaderboard'); }}
                  className="w-full px-3.5 py-2 text-left text-slate-300 hover:text-white hover:bg-slate-800 flex items-center space-x-2"
                >
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>Global Leaderboard</span>
                </button>
                {AuthService.isAuthorizedAdmin(currentUser) && (
                  <button
                    onClick={() => { setProfileDropdownOpen(false); onNavigate('admin'); }}
                    className="w-full px-3.5 py-2 text-left text-amber-400 hover:text-amber-300 hover:bg-slate-800 flex items-center space-x-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span>Admin Studio</span>
                  </button>
                )}
                <button
                  onClick={() => { setProfileDropdownOpen(false); onLogout(); }}
                  className="w-full px-3.5 py-2 text-left text-rose-300 hover:bg-rose-950/30 flex items-center space-x-2 border-t border-slate-800"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-md shadow-indigo-600/30 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>

    {/* Mobile Slide-Down Navigation Drawer (<md viewports) */}
    {mobileMenuOpen && (
      <div
        id="mobile-nav-drawer"
        role="navigation"
        aria-label="Mobile Navigation"
        className="md:hidden bg-slate-900 border-b border-slate-800 px-4 py-3 space-y-2 z-40 print:hidden"
      >
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => handleMobileNavigate('dashboard')}
            className={`px-3 py-2 rounded-xl font-semibold text-left flex items-center space-x-2 ${
              currentView === 'dashboard' ? 'bg-indigo-600 text-white' : 'bg-slate-800/80 text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileNavigate('tracks')}
            className={`px-3 py-2 rounded-xl font-semibold text-left flex items-center space-x-2 ${
              currentView === 'tracks' || currentView === 'course-detail' || currentView === 'lesson'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800/80 text-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Courses</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileNavigate('projects')}
            className={`px-3 py-2 rounded-xl font-semibold text-left flex items-center space-x-2 ${
              currentView === 'projects' || currentView === 'project-milestone'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800/80 text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Projects</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileNavigate('daily')}
            className={`px-3 py-2 rounded-xl font-semibold text-left flex items-center space-x-2 ${
              currentView === 'daily' ? 'bg-indigo-600 text-white' : 'bg-slate-800/80 text-slate-200'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Daily Sprint</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileNavigate('playground')}
            className={`px-3 py-2 rounded-xl font-semibold text-left flex items-center space-x-2 ${
              currentView === 'playground' ? 'bg-indigo-600 text-white' : 'bg-slate-800/80 text-slate-200'
            }`}
          >
            <FileCode2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Playground</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileNavigate('vault')}
            className={`px-3 py-2 rounded-xl font-semibold text-left flex items-center space-x-2 ${
              currentView === 'vault' ? 'bg-indigo-600 text-white' : 'bg-slate-800/80 text-slate-200'
            }`}
          >
            <Award className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Certificates</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileNavigate('leaderboard')}
            className={`px-3 py-2 rounded-xl font-semibold text-left flex items-center space-x-2 ${
              currentView === 'leaderboard' ? 'bg-indigo-600 text-white' : 'bg-slate-800/80 text-slate-200'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Leaderboard</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileNavigate('bughunter')}
            className={`px-3 py-2 rounded-xl font-semibold text-left flex items-center space-x-2 ${
              currentView === 'bughunter' ? 'bg-indigo-600 text-white' : 'bg-slate-800/80 text-slate-200'
            }`}
          >
            <Bug className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Bug Hunter</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileNavigate('system-design')}
            className={`px-3 py-2 rounded-xl font-semibold text-left flex items-center space-x-2 ${
              currentView === 'system-design' ? 'bg-indigo-600 text-white' : 'bg-slate-800/80 text-slate-200'
            }`}
          >
            <Network className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>System Design</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileNavigate('study')}
            className={`px-3 py-2 rounded-xl font-semibold text-left flex items-center space-x-2 ${
              currentView === 'study' ? 'bg-indigo-600 text-white' : 'bg-slate-800/80 text-slate-200'
            }`}
          >
            <Brain className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Study Center</span>
          </button>
          <button
            type="button"
            onClick={() => handleMobileNavigate('roadmap')}
            className={`px-3 py-2 rounded-xl font-semibold text-left flex items-center space-x-2 ${
              currentView === 'roadmap' ? 'bg-indigo-600 text-white' : 'bg-slate-800/80 text-slate-200'
            }`}
          >
            <GitFork className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Roadmap</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenPlacementQuiz();
            }}
            className="px-3 py-2 rounded-xl font-semibold text-left flex items-center space-x-2 bg-slate-800/80 text-slate-200"
          >
            <Zap className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Placement Quiz</span>
          </button>
        </div>

        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Level {levelInfo.level} • <strong className="text-amber-400 font-mono">{userStats.xp} XP</strong></span>
          <span>{userStats.streakDays}d Streak</span>
        </div>
      </div>
    )}
    </>
  );
};
