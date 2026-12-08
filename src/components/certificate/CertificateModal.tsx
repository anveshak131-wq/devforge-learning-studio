import React, { useState } from 'react';
import { X, Printer, Check, Award, ExternalLink, Copy } from 'lucide-react';
import { Certificate } from '../../types/auth';
import { AuthService } from '../../services/authService';
import { getCertificateTheme } from '../../utils/certificateTemplates';
import { CertificateDiplomaCard } from './CertificateDiplomaCard';

const LinkedInIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.67 1.67 0 0 0-1.67 1.67 1.67 1.67 0 0 0 1.67 1.67 1.67 1.67 0 0 0 1.67-1.67c0-.92-.75-1.67-1.67-1.67Z" />
  </svg>
);

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  certificate: Certificate | null;
  onOpenPublicVerify?: (credentialId: string) => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  certificate,
  onOpenPublicVerify
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen || !certificate) return null;

  const publicUrl = AuthService.getPublicVerificationUrl(certificate.credentialId);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleAddToLinkedIn = () => {
    const url = AuthService.buildLinkedInCertUrl(certificate);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleOpenVerifyPage = () => {
    if (onOpenPublicVerify) {
      onClose();
      onOpenPublicVerify(certificate.credentialId);
    } else {
      window.open(`/verify/${certificate.credentialId}`, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col font-sans my-auto">
        {/* Modal Toolbar (hidden when printing) */}
        <div className="p-4 border-b border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center space-x-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-white text-base">
              {getCertificateTheme(certificate.certificateType).label}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 1-Click Add to LinkedIn */}
            <button
              onClick={handleAddToLinkedIn}
              className="px-3 py-1.5 rounded-lg bg-[#0a66c2] hover:bg-[#004182] text-white text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-[#0a66c2]/20 transition"
              title="Add this certification directly to your LinkedIn profile"
            >
              <LinkedInIcon className="w-3.5 h-3.5" />
              <span>Add to LinkedIn</span>
            </button>

            {/* Copy Verification Link */}
            <button
              onClick={handleCopyLink}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1.5 transition border border-slate-700"
              title="Copy public verification link"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied Link!' : 'Copy Link'}</span>
            </button>

            {/* Print / PDF */}
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-bold text-xs flex items-center space-x-1.5 shadow-lg shadow-amber-500/20 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>PDF / Print</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* The Printable Certificate Container */}
        <div className="p-6 md:p-10 bg-slate-950 print:bg-white print:p-0 flex items-center justify-center overflow-x-auto">
          <CertificateDiplomaCard certificate={certificate} />
        </div>

        {/* Public Sharing Footer Banner */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 print:hidden">
          <div className="flex items-center space-x-2 truncate">
            <span className="text-slate-500 shrink-0">Official Verification URL:</span>
            <span className="font-mono text-slate-300 truncate">{publicUrl}</span>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={handleOpenVerifyPage}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1"
            >
              <span>View Public Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
