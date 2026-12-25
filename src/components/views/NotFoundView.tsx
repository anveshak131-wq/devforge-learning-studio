import React from 'react';
import { Compass, BookOpen, Home } from 'lucide-react';

interface NotFoundViewProps {
  onNavigateHome: () => void;
  onNavigateCourses: () => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({
  onNavigateHome,
  onNavigateCourses,
}) => {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center bg-slate-950 px-4 py-16 text-center font-sans">
      <div className="max-w-lg w-full rounded-2xl bg-slate-900/70 border border-slate-800 p-8 shadow-2xl space-y-6">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
          <Compass className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-indigo-400">
            Error 404
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Page Not Found
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            The page you requested does not exist or may have moved. You can return to the DevForge homepage or jump straight into our coding courses.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <a
            href="/courses"
            onClick={(e) => {
              e.preventDefault();
              onNavigateCourses();
            }}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/30 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <BookOpen className="w-4 h-4" />
            <span>Explore Courses</span>
          </a>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center justify-center space-x-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </a>
        </div>
      </div>
    </div>
  );
};
