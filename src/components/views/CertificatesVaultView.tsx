import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Download, 
  Printer, 
  ShieldCheck, 
  Sparkles, 
  Calendar, 
  CheckCircle2, 
  Lock, 
  ArrowRight,
  User,
  Edit2,
  ExternalLink,
  Share2,
  Receipt,
  CreditCard,
  Bug,
  Layers
} from 'lucide-react';
import { Certificate, FounderStats, PaymentReceipt, PurchaseRecord, UpgradeEligibility, User as UserType } from '../../types/auth';
import { PRICING_CATALOG } from '../../config/pricing';
import { downloadReceiptPdf } from '../../utils/receiptPdfGenerator';
import { UserStats } from '../../types';
import { CourseStorageService } from '../../services/courseStorageService';
import { ALL_PROJECTS } from '../../data/projects';
import { ALL_BUG_CHALLENGES } from '../../data/bugChallenges';
import { AuthService } from '../../services/authService';
import { PaymentService } from '../../services/paymentService';
import { ProgressStorage } from '../../services/progressStorage';
import { getCertificateTheme, buildSampleReferenceCertificate } from '../../utils/certificateTemplates';
import { CertificateDiplomaCard } from '../certificate/CertificateDiplomaCard';
import { LanguageIcon } from '../common/LanguageIcon';

const LinkedInIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.67 1.67 0 0 0-1.67 1.67 1.67 1.67 0 0 0 1.67 1.67 1.67 1.67 0 0 0 1.67-1.67c0-.92-.75-1.67-1.67-1.67Z" />
  </svg>
);

interface CertificatesVaultViewProps {
  currentUser: UserType | null;
  userStats: UserStats;
  initialTab?: 'certificates' | 'receipts';
  onOpenAuth: (cfg?: any) => void;
  onViewCertificate: (cert: Certificate) => void;
  onNavigateLesson: (trackSlug: string, lessonId: string) => void;
  onUserUpdated: (user: UserType) => void;
  onOpenPublicVerify?: (credentialId: string) => void;
  onViewReceipt?: (receipt: PaymentReceipt) => void;
}

export const CertificatesVaultView: React.FC<CertificatesVaultViewProps> = ({
  currentUser,
  userStats,
  initialTab = 'certificates',
  onOpenAuth,
  onViewCertificate,
  onNavigateLesson,
  onUserUpdated,
  onOpenPublicVerify,
  onViewReceipt,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(currentUser?.fullName || '');
  const [activeVaultTab, setActiveVaultTab] = useState<'certificates' | 'receipts'>(initialTab);
  const [userCerts, setUserCerts] = useState<Certificate[]>(() => AuthService.getUserCertificates());
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [showSamplePreview, setShowSamplePreview] = useState<boolean>(false);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [purchasesLoading, setPurchasesLoading] = useState(false);
  const [founder, setFounder] = useState<FounderStats | null>(null);
  const [upgradeEligibility, setUpgradeEligibility] = useState<UpgradeEligibility | null>(null);
  const [refundOrderId, setRefundOrderId] = useState<string | null>(null);
  const [refundReason, setRefundReason] = useState('');
  const [refundBusy, setRefundBusy] = useState(false);
  const [refundMsg, setRefundMsg] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);
  const [upgradingBusy, setUpgradingBusy] = useState(false);
  const receipts = PaymentService.getLocalReceipts();
  const samplePreviewCert = buildSampleReferenceCertificate({
    certificateType: 'course',
    recipientName: currentUser?.fullName || 'Alex Rivera (Sample)',
  });

  useEffect(() => {
    setActiveVaultTab(initialTab);
  }, [initialTab]);

  const loadPurchases = async () => {
    if (!currentUser) {
      setPurchases([]);
      return;
    }
    setPurchasesLoading(true);
    const res = await PaymentService.getPurchases();
    setPurchasesLoading(false);
    if (res.success) {
      setPurchases(res.purchases);
      if (res.founder) setFounder(res.founder);
      if (res.upgradeEligibility) setUpgradeEligibility(res.upgradeEligibility);
    }
  };

  // Pull server-issued certificates & D1 purchases
  useEffect(() => {
    AuthService.syncUserCertificatesFromServer().then(() => {
      setUserCerts(AuthService.getUserCertificates());
    });
    loadPurchases();
  }, [currentUser?.id]);

  const handleSubmitRefundRequest = async (orderId: string) => {
    if (refundReason.trim().length < 5) {
      setRefundMsg({ text: 'Please enter a brief refund reason (at least 5 characters).', type: 'err' });
      return;
    }
    setRefundBusy(true);
    setRefundMsg(null);
    const res = await PaymentService.requestRefund(orderId, refundReason.trim());
    setRefundBusy(false);
    if (res.success) {
      setRefundMsg({ text: res.message || 'Refund request submitted for review.', type: 'ok' });
      setRefundOrderId(null);
      setRefundReason('');
      await loadPurchases();
    } else {
      setRefundMsg({ text: res.error || 'Could not submit refund request.', type: 'err' });
    }
  };

  const handleUpgradeToAllAccess = (kind: 'upgrade_single_to_all' | 'upgrade_two_to_all') => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    setUpgradingBusy(true);
    PaymentService.openProductCheckout({
      productCode: kind,
      itemId: 'all',
      description:
        kind === 'upgrade_single_to_all'
          ? '30-Day Upgrade: Single Course → All-Access (+₹300)'
          : '30-Day Upgrade: 2-Course Bundle → All-Access (+₹150)',
      currentUser,
      onSuccess: async (_pid, _rcp, updatedUser) => {
        setUpgradingBusy(false);
        if (updatedUser) onUserUpdated(updatedUser);
        await loadPurchases();
      },
      onError: (err) => {
        setUpgradingBusy(false);
        setRefundMsg({ text: err, type: 'err' });
      },
    });
  };

  const handleClaimSpecialCertificate = async (params: {
    certificateType: 'project' | 'bughunter';
    trackId: string;
    trackTitle: string;
    language: any;
    skillsVerified: string[];
  }) => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    setClaimingId(params.trackId);
    await ProgressStorage.pushToCloud();
    const cert = await AuthService.issueCertificateOnServer(
      params.trackId,
      params.trackTitle,
      params.language,
      params.skillsVerified,
      undefined,
      params.certificateType
    );
    setClaimingId(null);
    if (cert) {
      setUserCerts(AuthService.getUserCertificates());
      onViewCertificate(cert);
    }
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    const updated = AuthService.updateProfile(nameInput);
    if (updated) {
      onUserUpdated(updated);
      setEditingName(false);
    }
  };

  const handleOpenVerify = (credentialId: string) => {
    if (onOpenPublicVerify) {
      onOpenPublicVerify(credentialId);
    } else {
      window.open(`/verify/${credentialId}`, '_blank');
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-3.5rem)] overflow-y-auto bg-slate-950 p-4 sm:p-6 md:p-8 space-y-8 font-sans">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-900 border border-amber-500/30 p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center space-x-1">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Credentials Vault</span>
            </span>
            <span className="text-xs text-slate-400">Issued by DevForge Learning Studio</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            My Course Certificates
          </h1>
          <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
            Every track, guided project milestone set, or debugging suite you complete unlocks a DevForge Certificate of Completion stamped with your name and a unique Credential ID verifiable on DevForge&rsquo;s verification page.
          </p>

          {/* Profile Name Management */}
          {currentUser ? (
            <div className="pt-2 flex items-center space-x-2 text-xs">
              <span className="text-slate-400">Certificate Recipient Name:</span>
              {!editingName ? (
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-white bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700">
                    {currentUser.fullName}
                  </span>
                  <button
                    onClick={() => { setEditingName(true); setNameInput(currentUser.fullName); }}
                    className="p-1 text-slate-400 hover:text-white transition"
                    title="Edit Name on Certificates"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSaveName} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded px-2 py-0.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    placeholder="Your Full Name"
                  />
                  <button type="submit" className="px-2 py-0.5 rounded bg-indigo-600 text-white text-xs font-medium">Save</button>
                  <button type="button" onClick={() => setEditingName(false)} className="text-slate-500 text-xs">Cancel</button>
                </form>
              )}
            </div>
          ) : (
            <div className="pt-2 flex items-center space-x-2">
              <button
                onClick={onOpenAuth}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-indigo-600/30 transition"
              >
                <span>Sign In or Sign Up to Claim Certificates</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Certificate counter card */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 min-w-[200px] flex flex-col items-center justify-center text-center space-y-1">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mb-1">
            <Award className="w-6 h-6 text-amber-400" />
          </div>
          <span className="text-2xl font-extrabold text-white font-mono">{userCerts.length}</span>
          <span className="text-xs text-slate-400">Certificates Earned</span>
        </div>
      </div>

      {/* Vault Category Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveVaultTab('certificates')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
            activeVaultTab === 'certificates'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
          }`}
        >
          <Award className="w-4 h-4 text-amber-400" />
          <span>Course Certificates ({userCerts.length})</span>
        </button>

        <button
          onClick={() => setActiveVaultTab('receipts')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition ${
            activeVaultTab === 'receipts'
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
          }`}
        >
          <Receipt className="w-4 h-4 text-indigo-400" />
          <span>My Purchases &amp; Receipts ({Math.max(purchases.length, receipts.length)})</span>
        </button>
      </div>

      {activeVaultTab === 'receipts' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center space-x-2">
                <Receipt className="w-5 h-5 text-indigo-400" />
                <span>My Purchases, Receipts &amp; Refunds</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Refunds can be requested within {PRICING_CATALOG.refundWindowDays} days if under {PRICING_CATALOG.refundMaxCompletionPercent}% of purchased content is completed.
              </p>
            </div>
            {founder && (
              <span className="text-xs font-mono px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 self-start">
                Founder Spots: {founder.founderSpotsLeft}/{founder.founderLimit} left (₹{founder.allAccessPriceInr})
              </span>
            )}
          </div>

          {upgradeEligibility && (upgradeEligibility.canUpgradeFromSingle || upgradeEligibility.canUpgradeFromTwo) && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/70 via-slate-900 to-amber-950/40 border border-indigo-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs space-y-0.5">
                <p className="font-bold text-white">30-Day Upgrade Available — Unlock All 20 Courses &amp; 39 Projects</p>
                <p className="text-slate-300">
                  {upgradeEligibility.canUpgradeFromTwo
                    ? `Upgrade your 2-Course Bundle to All-Access for just ₹${PRICING_CATALOG.upgradeTwoToAllInr}.`
                    : `Upgrade your Single Course pass to All-Access for just ₹${PRICING_CATALOG.upgradeSingleToAllInr}.`}
                </p>
              </div>
              <button
                onClick={() =>
                  handleUpgradeToAllAccess(
                    upgradeEligibility.canUpgradeFromTwo ? 'upgrade_two_to_all' : 'upgrade_single_to_all'
                  )
                }
                disabled={upgradingBusy}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shrink-0 transition disabled:opacity-50"
              >
                {upgradingBusy
                  ? 'Opening Checkout...'
                  : upgradeEligibility.canUpgradeFromTwo
                  ? `Upgrade to All-Access — ₹${PRICING_CATALOG.upgradeTwoToAllInr}`
                  : `Upgrade to All-Access — ₹${PRICING_CATALOG.upgradeSingleToAllInr}`}
              </button>
            </div>
          )}

          {refundMsg && (
            <div
              className={`p-3 rounded-xl border text-xs ${
                refundMsg.type === 'ok'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              {refundMsg.text}
            </div>
          )}

          {purchasesLoading ? (
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-400 font-mono">
              Loading verified purchases from server...
            </div>
          ) : purchases.length === 0 && receipts.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
              <Receipt className="w-12 h-12 mx-auto text-slate-600" />
              <h3 className="text-base font-bold text-slate-300">No Purchases Found Yet</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                When you unlock a course pass, bundle, guided project, or exam retake pass, your official payment receipts and 7-day refund options will appear here.
              </p>
            </div>
          ) : purchases.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {purchases.map((p) => {
                const asReceipt: PaymentReceipt = {
                  receiptNumber: p.receiptNumber || p.orderId,
                  paymentId: p.paymentId || '',
                  orderId: p.razorpayOrderId || p.orderId,
                  internalOrderId: p.orderId,
                  userId: currentUser?.id,
                  userEmail: currentUser?.email || '',
                  userName: currentUser?.fullName || 'Learner',
                  productCode: p.productCode,
                  itemType: p.itemType,
                  itemId: p.itemId,
                  selectedCourses: p.selectedCourses,
                  itemTitle: p.itemTitle,
                  amountInr: p.amountInr,
                  currency: 'INR',
                  paymentMethod: p.paymentMethod || 'ONLINE',
                  timestamp: p.paidAt,
                  issuedAtIst: p.issuedAtIst,
                  status: p.status,
                  verificationHash: p.verificationHash,
                };
                return (
                  <div
                    key={p.orderId}
                    className="p-5 rounded-2xl bg-gradient-to-tr from-slate-900 via-slate-900/90 to-indigo-950/20 border border-indigo-500/30 space-y-3.5 shadow-xl flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${
                            p.status === 'refunded'
                              ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                              : p.status === 'refund_pending' || p.refundRequest?.status === 'pending' || p.refundRequest?.status === 'approved'
                              ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                              : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          }`}
                        >
                          {p.status === 'refunded'
                            ? 'Refunded'
                            : p.refundRequest?.status === 'pending'
                            ? 'Refund Requested'
                            : p.status === 'refund_pending' || p.refundRequest?.status === 'approved'
                            ? 'Refund Processing'
                            : 'Paid & Active'}
                        </span>
                        <span className="text-xs font-mono font-bold text-indigo-300">
                          {p.receiptNumber || p.orderId}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white">{p.itemTitle}</h3>
                      {p.selectedCourses?.length > 0 && (
                        <p className="text-[11px] font-mono text-indigo-300">
                          Courses: {p.selectedCourses.join(', ')}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 text-[11px] font-mono text-slate-400">
                        <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                          {p.paymentId}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                          Completed: {p.completionPercent}%
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">{p.issuedAtIst}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-800 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-lg font-extrabold text-emerald-400 font-mono">
                          ₹{p.amountInr}.00
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => downloadReceiptPdf(asReceipt)}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 transition"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download PDF</span>
                          </button>
                          <button
                            onClick={() => onViewReceipt && onViewReceipt(asReceipt)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>View / Print</span>
                          </button>
                          {p.canRequestRefund && (
                            <button
                              onClick={() => {
                                setRefundOrderId(refundOrderId === p.orderId ? null : p.orderId);
                                setRefundMsg(null);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500/20 border border-slate-700 hover:border-amber-500/40 text-slate-200 text-xs font-semibold transition"
                            >
                              Request Refund
                            </button>
                          )}
                        </div>
                      </div>

                      {!p.canRequestRefund && p.refundIneligibilityReason && (
                        <p className="text-[11px] text-slate-500">
                          {p.refundIneligibilityReason} Need help? Email support.privatetoolbox@gmail.com.
                        </p>
                      )}

                      {refundOrderId === p.orderId && (
                        <div className="p-3 rounded-xl bg-slate-950/90 border border-amber-500/30 space-y-2">
                          <label className="block text-[11px] font-semibold text-amber-200">
                            Reason for refund request (within 7 days &amp; {p.completionPercent}% &lt; 20%):
                          </label>
                          <textarea
                            rows={2}
                            value={refundReason}
                            onChange={(e) => setRefundReason(e.target.value)}
                            placeholder="Briefly tell us what didn't work for you..."
                            className="w-full rounded-lg bg-slate-900 border border-slate-700 p-2 text-xs text-white focus:outline-none focus:border-amber-500"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setRefundOrderId(null)}
                              className="px-2.5 py-1 text-xs text-slate-400 hover:text-white"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={refundBusy}
                              onClick={() => handleSubmitRefundRequest(p.orderId)}
                              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold disabled:opacity-50"
                            >
                              {refundBusy ? 'Submitting...' : 'Submit Refund Request'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {receipts.map((rcp) => (
                <div
                  key={rcp.paymentId || rcp.receiptNumber}
                  className="p-5 rounded-2xl bg-gradient-to-tr from-slate-900 via-slate-900/90 to-indigo-950/20 border border-indigo-500/30 space-y-4 shadow-xl flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>Paid &amp; Verified</span>
                      </span>
                      <span className="text-xs font-mono font-bold text-indigo-400">
                        {rcp.receiptNumber}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white">{rcp.itemTitle}</h3>
                    <p className="text-xs text-slate-400">
                      Billed to: <strong className="text-slate-200">{rcp.userName || currentUser?.fullName || 'Student'}</strong> ({rcp.userEmail || currentUser?.email})
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono text-slate-400">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        Ref: {rcp.paymentId}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {rcp.paymentMethod || 'ONLINE'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-lg font-extrabold text-emerald-400 font-mono">
                        ₹{rcp.amountInr}.00
                      </span>
                      <span className="text-[11px] text-slate-500 block font-mono">
                        {rcp.issuedAtIst || new Date(rcp.timestamp).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => downloadReceiptPdf(rcp)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-md shadow-indigo-600/30 transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PDF</span>
                      </button>
                      <button
                        onClick={() => onViewReceipt && onViewReceipt(rcp)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>View / Print</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeVaultTab === 'certificates' && (
      <>
      {/* What a Certificate Proves + Interactive Sample Preview */}
      <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-white flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>What a DevForge Certificate Proves</span>
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              DevForge certificates are <strong className="text-slate-200">non-accredited course completion records</strong> issued by DevForge Learning Studio. Each issued certificate records your name, track title, completion date, optional exam score, and a unique Credential ID that anyone can look up at <code className="text-indigo-300">/verify/&lt;CREDENTIAL-ID&gt;</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSamplePreview((v) => !v)}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white shrink-0 transition"
          >
            {showSamplePreview ? 'Hide Sample Certificate' : 'View Sample Certificate Preview'}
          </button>
        </div>

        {showSamplePreview && (
          <div className="pt-2 space-y-2 border-t border-slate-800">
            <p className="text-[11px] font-mono text-amber-300">
              SAMPLE PREVIEW ONLY — This sample is not registered in DevForge verification records.
            </p>
            <div className="max-w-3xl mx-auto">
              <CertificateDiplomaCard
                certificate={samplePreviewCert}
                compactIdPrefix="Sample Preview #"
              />
            </div>
          </div>
        )}
      </div>

      {/* Earned Certificates Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white tracking-tight flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>Earned Credentials ({userCerts.length})</span>
        </h2>

        {userCerts.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
            <Award className="w-12 h-12 mx-auto text-slate-600" />
            <h3 className="text-base font-bold text-slate-300">No Certificates Earned Yet</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Complete all lessons in any language track below to unlock and download your official credential!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {userCerts.map((cert) => {
              const theme = getCertificateTheme(cert.certificateType);
              return (
              <div
                key={cert.id}
                className={`p-5 rounded-2xl bg-gradient-to-tr ${theme.cardBgClass} border ${theme.cardBorderClass} space-y-4 shadow-xl flex flex-col justify-between`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${theme.badgeClass}`}>
                      {theme.shortBadge}
                    </span>
                    <button
                      onClick={() => handleOpenVerify(cert.credentialId)}
                      className="text-xs font-mono text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 transition"
                      title="Open Public Verification Link"
                    >
                      <span>ID: {cert.credentialId}</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-white">{cert.trackTitle}</h3>
                  <p className="text-xs text-slate-400">Conferred upon: <strong className="text-slate-200">{cert.userName}</strong></p>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {cert.skillsVerified.slice(0, 3).map((skill, sIdx) => (
                      <span key={sIdx} className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 font-mono">Issued {cert.issuedAt}</span>
                  
                  <div className="flex items-center space-x-2">
                    {/* 1-Click LinkedIn Add */}
                    <button
                      onClick={() => window.open(AuthService.buildLinkedInCertUrl(cert), '_blank')}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0a66c2] hover:bg-[#004182] text-white text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition"
                      title="Add directly to your LinkedIn Profile"
                    >
                      <LinkedInIcon className="w-3 h-3" />
                      <span>Add to LinkedIn</span>
                    </button>

                    {/* View Public Verification Link */}
                    <button
                      onClick={() => handleOpenVerify(cert.credentialId)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1 border border-slate-700 transition"
                      title="View Public Verification Link"
                    >
                      <ExternalLink className="w-3 h-3 text-indigo-400" />
                      <span>Verify</span>
                    </button>

                    {/* View Certificate Modal */}
                    <button
                      onClick={() => onViewCertificate(cert)}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-amber-500/20 transition"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Track Completion Status & Unlock Checklist */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white tracking-tight flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          <span>Certificate Progress by Course</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CourseStorageService.getTracks().map(track => {
            const earnedCertTrackIds = new Set(
              userCerts.map(c => String(c.trackId || '').toLowerCase())
            );
            const tStats = ProgressStorage.getTrackCompletionStats(track, userStats, earnedCertTrackIds);
            const completedCount = tStats.completedCount;
            const total = tStats.totalCount;
            const isCompleted = tStats.isGraduated;

            return (
              <div
                key={track.id}
                className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono flex items-center space-x-1.5">
                      <LanguageIcon language={track.language} className="w-3.5 h-3.5" />
                      <span>{track.language}</span>
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      {completedCount}/{total} Lessons{tStats.newBonusCount > 0 ? ` (+${tStats.newBonusCount} bonus)` : ''}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white">{track.title}</h3>
                  <p className="text-xs text-slate-400">{track.tagline}</p>

                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mt-2">
                    <div
                      className={`h-full bg-gradient-to-r ${track.color}`}
                      style={{ width: `${tStats.progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  {isCompleted ? (
                    <span className="text-xs text-emerald-400 font-semibold flex items-center space-x-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Ready to Claim / Claimed</span>
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">
                      {total - completedCount} lesson{total - completedCount > 1 ? 's' : ''} remaining
                    </span>
                  )}

                  <button
                    onClick={() => onNavigateLesson(track.slug, track.lessons[0].id)}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1 transition"
                  >
                    <span>{isCompleted ? 'Review Course' : 'Continue Course'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Capstone Projects & BugHunter Certificates */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white tracking-tight flex items-center space-x-2">
          <Layers className="w-5 h-5 text-cyan-400" />
          <span>Guided Projects &amp; BugHunter Credentials</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* BugHunter Production Debugger Credential */}
          {(() => {
            const solvedBugs = userStats.completedBugIds || [];
            const totalBugs = ALL_BUG_CHALLENGES.length;
            const isBugReady = solvedBugs.length >= totalBugs;
            const existingBugCert = userCerts.find(
              (c) => c.certificateType === 'bughunter' && !c.revoked
            );
            return (
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-emerald-500/30 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center space-x-1">
                      <Bug className="w-3 h-3" />
                      <span>Production Debugger</span>
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      {solvedBugs.length}/{totalBugs} Incidents
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">BugHunter Arena Credential</h3>
                  <p className="text-xs text-slate-400">
                    Patch all {totalBugs} production PR incident simulations to earn the Certified Production Debugger credential.
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-between">
                  <span className={`text-xs font-semibold ${isBugReady ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {existingBugCert ? 'Issued' : isBugReady ? 'Eligible to Claim' : `${totalBugs - solvedBugs.length} PR(s) remaining`}
                  </span>
                  {existingBugCert ? (
                    <button
                      onClick={() => onViewCertificate(existingBugCert)}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold"
                    >
                      View Credential
                    </button>
                  ) : isBugReady && (
                    <button
                      disabled={claimingId === 'bughunter-arena'}
                      onClick={() =>
                        handleClaimSpecialCertificate({
                          certificateType: 'bughunter',
                          trackId: 'bughunter-arena',
                          trackTitle: `BugHunter Production PR Debugging Arena (${totalBugs}/${totalBugs} Incidents)`,
                          language: 'typescript',
                          skillsVerified: ALL_BUG_CHALLENGES.map((b) => b.category),
                        })
                      }
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50"
                    >
                      {claimingId === 'bughunter-arena' ? 'Issuing...' : 'Claim Debugger Cert'}
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Completed Guided Projects */}
          {ALL_PROJECTS.filter((p) => userStats.completedProjectIds.includes(p.id)).map((proj) => {
            const existingProjCert = userCerts.find(
              (c) => c.certificateType === 'project' && c.trackId.toLowerCase() === proj.id.toLowerCase() && !c.revoked
            );
            return (
              <div key={proj.id} className="p-5 rounded-2xl bg-slate-900/60 border border-cyan-500/30 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      Capstone Project
                    </span>
                    <span className="text-xs font-mono text-emerald-400">Completed</span>
                  </div>
                  <h3 className="text-base font-bold text-white">{proj.title}</h3>
                  <p className="text-xs text-slate-400">{proj.tagline}</p>
                </div>
                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-cyan-300 font-semibold">
                    {existingProjCert ? 'Issued' : 'Eligible to Claim'}
                  </span>
                  {existingProjCert ? (
                    <button
                      onClick={() => onViewCertificate(existingProjCert)}
                      className="px-3.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold"
                    >
                      View Credential
                    </button>
                  ) : (
                    <button
                      disabled={claimingId === proj.id}
                      onClick={() =>
                        handleClaimSpecialCertificate({
                          certificateType: 'project',
                          trackId: proj.id,
                          trackTitle: proj.title,
                          language: proj.language,
                          skillsVerified: proj.skillsLearned || proj.whatYouWillBuild || [],
                        })
                      }
                      className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold disabled:opacity-50"
                    >
                      {claimingId === proj.id ? 'Issuing...' : 'Claim Project Cert'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      </>
      )}
    </div>
  );
};
