import React from 'react';
import { Award, ShieldCheck, Sparkles, Bug, Layers } from 'lucide-react';
import { Certificate } from '../../types/auth';
import { getCertificateTheme } from '../../utils/certificateTemplates';

interface CertificateDiplomaCardProps {
  certificate: Certificate;
  compactIdPrefix?: string;
}

export const CertificateDiplomaCard: React.FC<CertificateDiplomaCardProps> = ({
  certificate,
  compactIdPrefix = 'Verification Credential #',
}) => {
  const theme = getCertificateTheme(certificate.certificateType);
  const isDistinction =
    (certificate.examScore !== undefined && certificate.examScore >= 90) ||
    certificate.grade === 'Distinction';
  const isHighHonors =
    (certificate.examScore !== undefined && certificate.examScore >= 80) ||
    certificate.grade === 'High Honors';

  const SealIcon =
    theme.type === 'bughunter' ? Bug : theme.type === 'project' ? Layers : Award;

  return (
    <div
      id="certificate-print-area"
      className={`w-full max-w-[850px] aspect-[1.414/1] bg-gradient-to-b from-slate-900 via-[#0a0f1d] to-slate-950 border-[8px] border-double ${theme.borderClass} rounded-xl p-6 sm:p-10 md:p-12 text-center flex flex-col justify-between shadow-2xl relative overflow-hidden select-none print:border-black print:bg-white print:text-black print:shadow-none print:rounded-none`}
    >
      {/* Background subtle watermark / security pattern */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(${theme.dotColorHex} 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Certificate Header */}
      <div className="space-y-2 relative z-10">
        <div className={`flex items-center justify-center space-x-2 ${theme.accentTextClass}`}>
          <Sparkles className="w-4 h-4" />
          <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.3em] font-extrabold">
            DevForge Academy of Software Engineering
          </span>
          <Sparkles className="w-4 h-4" />
        </div>

        <h1
          className={`text-xl sm:text-2xl md:text-3xl font-serif tracking-wider font-extrabold text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGradientClass} print:text-black`}
        >
          {theme.diplomaTitle}
        </h1>
        <p className="text-[10px] sm:text-[11px] text-slate-400 print:text-slate-600 uppercase tracking-widest font-mono">
          {compactIdPrefix}
          {certificate.credentialId}
        </p>
      </div>

      {/* Recipient Section */}
      <div className="my-2 sm:my-4 space-y-1 relative z-10">
        <p className="text-[11px] sm:text-xs text-slate-300 print:text-slate-700 italic">
          This is proudly awarded to
        </p>
        <h2
          className={`text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white print:text-black tracking-wide border-b ${theme.nameBorderClass} pb-2 inline-block px-8 max-w-full truncate`}
        >
          {certificate.userName}
        </h2>
        <p className="text-[11px] sm:text-xs text-slate-300 print:text-slate-700 mt-2 max-w-xl mx-auto leading-relaxed">
          {theme.achievementLine}
        </p>
        <h3 className={`text-lg sm:text-xl md:text-2xl font-bold ${theme.trackTitleClass} tracking-tight pt-1`}>
          {certificate.trackTitle}
        </h3>
        {certificate.examScore !== undefined ? (
          <div className="pt-2">
            <span
              className={`px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono font-bold ${theme.badgeClass} border print:border-black print:text-black inline-flex items-center space-x-1.5 shadow-sm`}
            >
              <ShieldCheck className="w-3.5 h-3.5 print:text-black" />
              <span>
                Certified Exam Score: {certificate.examScore}% • {certificate.grade}
              </span>
            </span>
          </div>
        ) : (
          theme.type !== 'course' && (
            <div className="pt-2">
              <span
                className={`px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono font-bold ${theme.badgeClass} border print:border-black print:text-black inline-flex items-center space-x-1.5 shadow-sm`}
              >
                <ShieldCheck className="w-3.5 h-3.5 print:text-black" />
                <span>
                  {theme.shortBadge} • {certificate.grade}
                </span>
              </span>
            </div>
          )
        )}
      </div>

      {/* Competencies Verified */}
      <div className="relative z-10 py-2 border-t border-b border-slate-800/80 print:border-slate-300 max-w-lg mx-auto">
        <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
          {theme.competenciesHeading}
        </span>
        <div className="flex flex-wrap justify-center gap-1 sm:gap-1.5 text-[9px] sm:text-[10px] font-mono text-slate-300 print:text-slate-800">
          {certificate.skillsVerified.slice(0, 10).map((skill, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded bg-slate-800/60 print:bg-slate-200 border border-slate-700/50 print:border-slate-400"
            >
              {skill}
            </span>
          ))}
          {certificate.skillsVerified.length > 10 && (
            <span className="px-2 py-0.5 rounded bg-slate-800/60 print:bg-slate-200 border border-slate-700/50 text-slate-400">
              +{certificate.skillsVerified.length - 10} more topics
            </span>
          )}
        </div>
      </div>

      {/* Footer Signatures and Verification */}
      <div className="pt-3 sm:pt-4 flex items-end justify-between text-xs text-slate-400 print:text-slate-700 relative z-10">
        <div className="text-left space-y-0.5 sm:space-y-1">
          <span className="text-[9px] sm:text-[10px] text-slate-500 print:text-slate-600 uppercase tracking-wider block">
            Date of Conferral
          </span>
          <span className="font-semibold text-slate-200 print:text-black font-mono text-[11px] sm:text-xs">
            {certificate.issuedAt}
          </span>
        </div>

        {/* Seal Emblem */}
        <div className="flex flex-col items-center">
          <div
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full p-[2px] shadow-lg flex items-center justify-center ${
              theme.type === 'project'
                ? 'bg-gradient-to-tr from-cyan-400 via-sky-300 to-indigo-500 shadow-cyan-500/30 ring-2 ring-cyan-400/40'
                : theme.type === 'bughunter'
                ? 'bg-gradient-to-tr from-emerald-400 via-teal-300 to-rose-400 shadow-emerald-500/30 ring-2 ring-emerald-400/40'
                : isDistinction
                ? 'bg-gradient-to-tr from-amber-400 via-yellow-300 to-amber-600 shadow-amber-500/40 ring-2 ring-amber-400/50'
                : isHighHonors
                ? 'bg-gradient-to-tr from-slate-300 via-indigo-200 to-slate-400 shadow-indigo-500/30 ring-2 ring-indigo-400/50'
                : 'bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-600 shadow-amber-500/30'
            }`}
          >
            <div
              className={`w-full h-full rounded-full bg-slate-950 print:bg-white flex flex-col items-center justify-center ${theme.accentTextClass}`}
            >
              <SealIcon className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-[6px] sm:text-[7px] font-black tracking-tighter uppercase">
                {isDistinction ? 'DISTINCTION' : isHighHonors ? 'HONORS' : 'VERIFIED'}
              </span>
            </div>
          </div>
        </div>

        <div className="text-right space-y-0.5 sm:space-y-1">
          <div
            className={`font-serif italic text-sm sm:text-base ${theme.accentTextClass} print:text-black border-b border-slate-700 print:border-black pb-0.5 sm:pb-1`}
          >
            DevForge Academic Council
          </div>
          <span className="text-[9px] sm:text-[10px] text-slate-500 print:text-slate-600 uppercase tracking-wider block">
            {theme.boardSubtitle}
          </span>
        </div>
      </div>
    </div>
  );
};
