import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Receipt,
  Printer,
  Download,
  CheckCircle2,
  ShieldCheck,
  Copy,
  Check,
  X,
  RotateCcw,
} from 'lucide-react';
import { PaymentReceipt } from '../../types/auth';
import {
  downloadReceiptPdf,
  formatReceiptIstDate,
  getReceiptPdfFilename,
} from '../../utils/receiptPdfGenerator';

interface PaymentReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  receipt: PaymentReceipt | null;
}

export const PaymentReceiptModal: React.FC<PaymentReceiptModalProps> = ({
  isOpen,
  onClose,
  receipt,
}) => {
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !receipt) return null;

  const formattedIst = formatReceiptIstDate(receipt);
  const isRefunded = receipt.status === 'refunded';
  const isRefundPending = receipt.status === 'refund_pending';
  const statusLabel = isRefunded
    ? 'REFUNDED'
    : isRefundPending
    ? 'REFUND PENDING'
    : 'PAID & VERIFIED';

  const selectedCoursesText =
    Array.isArray(receipt.selectedCourses) && receipt.selectedCourses.length > 0
      ? receipt.selectedCourses.join(', ')
      : '';

  const pdfFilename = getReceiptPdfFilename(receipt);

  const handleCopyReceiptId = () => {
    try {
      navigator.clipboard.writeText(receipt.receiptNumber || receipt.paymentId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleDownloadPdf = () => {
    downloadReceiptPdf(receipt);
  };

  const handlePrint = () => {
    const prevTitle = document.title;
    document.title = pdfFilename.replace(/\.pdf$/i, '');
    const restore = () => {
      document.title = prevTitle;
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    setTimeout(() => {
      window.print();
      setTimeout(restore, 1500);
    }, 50);
  };

  // Dedicated light-mode A4 print portal mounted directly on document.body (outside #root and .no-print)
  const printSheet =
    mounted && typeof document !== 'undefined'
      ? createPortal(
          <div id="devforge-print-sheet" aria-hidden="true">
            <style>{`
              #devforge-print-sheet {
                display: none;
              }
              @page {
                size: A4 portrait;
                margin: 12mm;
              }
              @media print {
                html, body {
                  background: #ffffff !important;
                  color: #0f172a !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  width: 100% !important;
                  height: auto !important;
                  overflow: visible !important;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                #root, .no-print {
                  display: none !important;
                }
                #devforge-print-sheet {
                  display: block !important;
                  position: static !important;
                  width: 100% !important;
                  max-width: 100% !important;
                  margin: 0 auto !important;
                  padding: 0 !important;
                  background: #ffffff !important;
                  color: #0f172a !important;
                  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
                }
                #devforge-print-sheet * {
                  visibility: visible !important;
                  box-sizing: border-box !important;
                }
                .df-print-card {
                  border: 1px solid #cbd5e1;
                  border-radius: 10px;
                  padding: 20px;
                  background: #ffffff;
                  color: #0f172a;
                }
                .df-print-header {
                  display: flex;
                  justify-content: space-between;
                  align-items: flex-start;
                  gap: 16px;
                  border-bottom: 2px solid #0f172a;
                  padding-bottom: 14px;
                  margin-bottom: 16px;
                }
                .df-print-grid {
                  display: grid;
                  grid-template-columns: 1fr 1fr;
                  gap: 16px;
                  background: #f8fafc;
                  border: 1px solid #cbd5e1;
                  border-radius: 8px;
                  padding: 12px 14px;
                  margin-bottom: 16px;
                  font-size: 12px;
                  line-height: 1.5;
                }
                .df-print-table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-bottom: 16px;
                  font-size: 12px;
                }
                .df-print-table th, .df-print-table td {
                  border: 1px solid #cbd5e1;
                  padding: 9px 11px;
                  text-align: left;
                  vertical-align: top;
                }
                .df-print-table th {
                  background: #f1f5f9;
                  color: #334155;
                  font-size: 10px;
                  text-transform: uppercase;
                  letter-spacing: 0.05em;
                }
                .df-print-footer {
                  border-top: 1px solid #cbd5e1;
                  padding-top: 12px;
                  font-size: 11px;
                  color: #334155;
                  line-height: 1.5;
                }
              }
            `}</style>
            <div className="df-print-card">
              <div className="df-print-header">
                <div>
                  <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>
                    DevForge Learning Studio
                  </h1>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', fontWeight: 700, color: '#1e293b' }}>
                    Payment Receipt — Not a GST Tax Invoice
                  </p>
                  <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#475569' }}>
                    Support: support.privatetoolbox@gmail.com
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '3px 9px',
                      borderRadius: '999px',
                      fontSize: '11px',
                      fontWeight: 700,
                      border: '1px solid #10b981',
                      color: '#065f46',
                      background: '#ecfdf5',
                    }}
                  >
                    {statusLabel}
                  </span>
                  <div style={{ marginTop: '6px', fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>
                    Receipt #: {receipt.receiptNumber}
                  </div>
                  <div style={{ marginTop: '2px', fontSize: '11px', color: '#475569' }}>
                    Date: {formattedIst}
                  </div>
                </div>
              </div>

              <div className="df-print-grid">
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#475569', marginBottom: '4px' }}>
                    Buyer Details
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '13px', color: '#0f172a' }}>
                    {receipt.userName || 'DevForge Learner'}
                  </div>
                  <div>{receipt.userEmail}</div>
                  {receipt.userId && <div style={{ color: '#475569', fontSize: '11px' }}>Account ID: {receipt.userId}</div>}
                </div>

                <div>
                  <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: '#475569', marginBottom: '4px' }}>
                    Payment Reference
                  </div>
                  <div><strong>Gateway:</strong> Razorpay</div>
                  <div><strong>Payment ID:</strong> {receipt.paymentId}</div>
                  {receipt.orderId && <div><strong>Order ID:</strong> {receipt.orderId}</div>}
                  <div><strong>Method:</strong> {receipt.paymentMethod || 'ONLINE'}</div>
                  <div><strong>Status:</strong> {statusLabel}</div>
                </div>
              </div>

              <table className="df-print-table">
                <thead>
                  <tr>
                    <th>Product &amp; Course Access</th>
                    <th>Plan Code</th>
                    <th style={{ textAlign: 'center' }}>Qty</th>
                    <th style={{ textAlign: 'right' }}>Amount Paid (INR)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <strong style={{ fontSize: '13px', color: '#0f172a' }}>{receipt.itemTitle}</strong>
                      {selectedCoursesText && (
                        <div style={{ marginTop: '3px', color: '#334155', fontSize: '11px' }}>
                          Selected Courses: {selectedCoursesText}
                        </div>
                      )}
                    </td>
                    <td>{receipt.productCode || receipt.itemType}</td>
                    <td style={{ textAlign: 'center' }}>1</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{receipt.amountInr}.00 (INR)</td>
                  </tr>
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'right', color: '#475569' }}>
                      Document Type:
                    </td>
                    <td style={{ textAlign: 'right', color: '#1e293b' }}>
                      Payment Receipt (Not a GST Tax Invoice)
                    </td>
                  </tr>
                  <tr style={{ background: '#eef2ff' }}>
                    <td colSpan={3} style={{ textAlign: 'right', fontWeight: 700, fontSize: '13px' }}>
                      Total Amount Paid:
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 800, fontSize: '14px', color: '#065f46' }}>
                      ₹{receipt.amountInr}.00
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="df-print-footer">
                <p style={{ margin: '0 0 6px' }}>
                  <strong>Refund Policy:</strong> Eligible within 7 days of purchase if less than 20% of purchased content is completed. Submit refund requests in My Purchases or email support.privatetoolbox@gmail.com.
                </p>
                <p style={{ margin: '0 0 6px' }}>
                  <strong>Notice:</strong> This Payment Receipt confirms your Razorpay transaction on DevForge Learning Studio. It is not a GST tax invoice.
                </p>
                <p style={{ margin: 0, wordBreak: 'break-all', color: '#475569' }}>
                  <strong>Verification Hash:</strong> {receipt.verificationHash}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {printSheet}

      <div
        className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto no-print"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden my-4 sm:my-8">
          <div className="flex flex-wrap items-center justify-between px-4 sm:px-6 py-4 bg-slate-800/80 border-b border-slate-700/70 gap-2">
            <div className="flex items-center space-x-2">
              <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                <Receipt className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-white tracking-wide">
                  Payment Receipt
                </h2>
                <span className="text-[11px] text-slate-400 font-mono">
                  {receipt.receiptNumber}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-md shadow-indigo-600/30 transition"
                title={`Download ${pdfFilename}`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold flex items-center space-x-1.5 transition"
                title="Print or Save as PDF"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Close"
                aria-label="Close receipt modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div id="devforge-receipt-printable" className="p-5 sm:p-6 md:p-8 space-y-5 text-slate-200 bg-slate-900">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-indigo-500/20">
                    DF
                  </div>
                  <span className="text-lg font-black text-white tracking-tight">
                    DevForge Learning Studio
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-semibold">
                  Payment Receipt • Not a GST Tax Invoice
                </p>
                <p className="text-[11px] text-slate-400">
                  Support: support.privatetoolbox@gmail.com
                </p>
              </div>

              <div className="text-left sm:text-right space-y-1">
                <span
                  className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    isRefunded
                      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                      : isRefundPending
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  }`}
                >
                  {isRefunded || isRefundPending ? (
                    <RotateCcw className="w-3.5 h-3.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span>{statusLabel}</span>
                </span>
                <p className="text-xs font-mono text-slate-400">
                  Receipt #: <span className="text-white font-bold">{receipt.receiptNumber}</span>
                </p>
                <p className="text-[11px] text-slate-400">
                  Date: {formattedIst}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-800/40 border border-slate-800 text-xs">
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Buyer Details:
                </span>
                <p className="font-bold text-white text-sm">
                  {receipt.userName || 'DevForge Learner'}
                </p>
                <p className="text-slate-300 font-mono break-all">
                  {receipt.userEmail}
                </p>
                {receipt.userId && (
                  <p className="text-[11px] text-slate-400 font-mono">
                    Account ID: {receipt.userId}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Payment Reference:
                </span>
                <p className="text-slate-300">
                  Gateway: <span className="font-semibold text-white">Razorpay</span>
                </p>
                <p className="font-mono text-indigo-300 font-bold break-all">
                  Payment ID: {receipt.paymentId}
                </p>
                {receipt.orderId && (
                  <p className="text-[11px] text-slate-300 font-mono break-all">
                    Order ID: {receipt.orderId}
                  </p>
                )}
                <p className="text-[11px] text-slate-400">
                  Method: {receipt.paymentMethod || 'ONLINE'}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/60 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Product &amp; Selected Courses</th>
                    <th className="py-3 px-4 text-center">Plan Code</th>
                    <th className="py-3 px-4 text-center">Qty</th>
                    <th className="py-3 px-4 text-right">Amount Paid (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  <tr>
                    <td className="py-3.5 px-4 space-y-1">
                      <p className="font-bold text-white text-sm">
                        {receipt.itemTitle}
                      </p>
                      {selectedCoursesText && (
                        <p className="text-[11px] text-indigo-300 font-mono">
                          Selected Courses: {selectedCoursesText}
                        </p>
                      )}
                      <p className="text-[11px] text-slate-400">
                        Lifetime access under DevForge Learning Studio terms.
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-300 font-mono">
                      {receipt.productCode || receipt.itemType}
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-300 font-mono">
                      1
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-white text-sm">
                      ₹{receipt.amountInr}.00
                    </td>
                  </tr>
                  <tr className="bg-slate-800/20">
                    <td colSpan={3} className="py-2.5 px-4 text-right text-slate-400">
                      Document Type:
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-300">
                      Not a GST Tax Invoice
                    </td>
                  </tr>
                  <tr className="bg-indigo-950/20 border-t border-indigo-500/30">
                    <td colSpan={3} className="py-3 px-4 text-right font-bold text-white text-sm">
                      Total Amount Paid:
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-extrabold text-emerald-400 text-base">
                      ₹{receipt.amountInr}.00
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center space-x-1 text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="font-semibold text-slate-300">Receipt Verification Seal:</span>
                </div>
                <p className="font-mono text-[11px] text-slate-400 break-all">
                  {receipt.verificationHash}
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Refund policy: Eligible within 7 days of purchase if less than 20% of purchased content is completed (via My Purchases or support.privatetoolbox@gmail.com).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyReceiptId}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 border border-slate-700 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied ID' : 'Copy ID'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-lg shadow-indigo-600/30 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
