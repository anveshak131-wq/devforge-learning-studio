import React, { useState } from 'react';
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

interface PaymentReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  receipt: PaymentReceipt | null;
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const PaymentReceiptModal: React.FC<PaymentReceiptModalProps> = ({
  isOpen,
  onClose,
  receipt,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !receipt) return null;

  const formattedIst =
    receipt.issuedAtIst ||
    new Date(receipt.timestamp).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }) + ' IST';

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

  const handleCopyReceiptId = () => {
    try {
      navigator.clipboard.writeText(receipt.receiptNumber || receipt.paymentId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>DevForge Payment Receipt ${escapeHtml(receipt.receiptNumber)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; max-width: 720px; margin: 32px auto; padding: 24px; line-height: 1.5; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 20px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; margin-bottom: 20px; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px; }
    th, td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: left; }
    th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; }
    .footer { font-size: 12px; color: #475569; border-top: 1px solid #e2e8f0; padding-top: 14px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 style="margin:0;font-size:20px;">DevForge Learning Studio</h1>
      <p style="margin:4px 0 0;color:#475569;font-size:13px;">Official Payment Receipt (Not a GST Tax Invoice)</p>
    </div>
    <div style="text-align:right">
      <span class="badge">${escapeHtml(statusLabel)}</span>
      <div style="margin-top:6px;font-weight:700;">Receipt #: ${escapeHtml(receipt.receiptNumber)}</div>
      <div style="font-size:12px;color:#475569;">Date: ${escapeHtml(formattedIst)}</div>
    </div>
  </div>
  <div class="grid">
    <div>
      <strong>Buyer</strong><br/>
      ${escapeHtml(receipt.userName || 'DevForge Learner')}<br/>
      ${escapeHtml(receipt.userEmail)}<br/>
      ${receipt.userId ? `Account ID: ${escapeHtml(receipt.userId)}` : ''}
    </div>
    <div>
      <strong>Razorpay Reference</strong><br/>
      Payment ID: ${escapeHtml(receipt.paymentId)}<br/>
      ${receipt.orderId ? `Order ID: ${escapeHtml(receipt.orderId)}<br/>` : ''}
      Method: ${escapeHtml(receipt.paymentMethod || 'ONLINE')}
    </div>
  </div>
  <table>
    <thead><tr><th>Product</th><th>Selected Courses / Scope</th><th style="text-align:right">Amount Paid (INR)</th></tr></thead>
    <tbody>
      <tr>
        <td><strong>${escapeHtml(receipt.itemTitle)}</strong></td>
        <td>${escapeHtml(selectedCoursesText || receipt.itemId || receipt.itemType)}</td>
        <td style="text-align:right"><strong>₹${escapeHtml(String(receipt.amountInr))}.00</strong></td>
      </tr>
    </tbody>
  </table>
  <div class="footer">
    <p><strong>Document Note:</strong> Payment receipt issued by DevForge Learning Studio. Not a GST tax invoice.</p>
    <p><strong>Refund Policy:</strong> Eligible within 7 days of purchase if less than 20% of purchased content is completed. Support: support.privatetoolbox@gmail.com</p>
    <p><strong>Verification Seal:</strong> ${escapeHtml(receipt.verificationHash)}</p>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${receipt.receiptNumber || receipt.paymentId}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #devforge-receipt-printable, #devforge-receipt-printable * {
            visibility: visible !important;
          }
          #devforge-receipt-printable {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100vw !important;
            height: auto !important;
            margin: 0 !important;
            padding: 36px 48px !important;
            background: #ffffff !important;
            color: #0f172a !important;
            box-shadow: none !important;
            border: none !important;
            z-index: 9999999 !important;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
          }
          .no-print {
            display: none !important;
          }
          .print-border {
            border: 1px solid #cbd5e1 !important;
          }
          .print-bg-slate {
            background-color: #f8fafc !important;
          }
          .print-text-dark {
            color: #0f172a !important;
          }
          .print-text-muted {
            color: #475569 !important;
          }
        }
      `}</style>

      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto no-print"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden my-8">
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 bg-slate-800/80 border-b border-slate-700/70 gap-2">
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
                onClick={handleDownloadHtml}
                className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold flex items-center space-x-1.5 transition"
                title="Download Receipt File"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>

              <button
                onClick={handlePrint}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-md shadow-indigo-600/30 transition"
                title="Print or Save PDF"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / PDF</span>
              </button>

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Close"
                aria-label="Close receipt modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div id="devforge-receipt-printable" className="p-6 md:p-8 space-y-6 text-slate-200 bg-slate-900">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800 print-border">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-indigo-500/20">
                    DF
                  </div>
                  <span className="text-lg font-black text-white tracking-tight print-text-dark">
                    DevForge Learning Studio
                  </span>
                </div>
                <p className="text-xs text-slate-400 print-text-muted">
                  Payment Receipt (Not a GST Tax Invoice) • support.privatetoolbox@gmail.com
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
                <p className="text-xs font-mono text-slate-400 print-text-muted">
                  Receipt #: <span className="text-white font-bold print-text-dark">{receipt.receiptNumber}</span>
                </p>
                <p className="text-[11px] text-slate-400 print-text-muted">
                  Date: {formattedIst}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-800/40 border border-slate-800 print-bg-slate print-border text-xs">
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase print-text-muted">
                  Buyer Details:
                </span>
                <p className="font-bold text-white text-sm print-text-dark">
                  {receipt.userName || 'DevForge Learner'}
                </p>
                <p className="text-slate-300 print-text-muted font-mono break-all">
                  {receipt.userEmail}
                </p>
                {receipt.userId && (
                  <p className="text-[11px] text-slate-400 font-mono">
                    Account ID: {receipt.userId}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase print-text-muted">
                  Razorpay Payment Reference:
                </span>
                <p className="font-mono text-indigo-300 font-bold print-text-dark break-all">
                  Payment: {receipt.paymentId}
                </p>
                {receipt.orderId && (
                  <p className="text-[11px] text-slate-300 print-text-muted font-mono break-all">
                    Order: {receipt.orderId}
                  </p>
                )}
                <p className="text-[11px] text-slate-400 print-text-muted">
                  Method: {receipt.paymentMethod || 'ONLINE'}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 print-border">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/60 print-bg-slate text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800 print-border">
                  <tr>
                    <th className="py-3 px-4">Product & Selected Courses</th>
                    <th className="py-3 px-4 text-center">Plan Code</th>
                    <th className="py-3 px-4 text-right">Amount Paid (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 print-border">
                  <tr>
                    <td className="py-3.5 px-4 space-y-1">
                      <p className="font-bold text-white print-text-dark text-sm">
                        {receipt.itemTitle}
                      </p>
                      {selectedCoursesText && (
                        <p className="text-[11px] text-indigo-300 print-text-muted font-mono">
                          Selected Courses: {selectedCoursesText}
                        </p>
                      )}
                      <p className="text-[11px] text-slate-400 print-text-muted">
                        Lifetime access under DevForge Learning Studio terms.
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-300 print-text-muted font-mono">
                      {receipt.productCode || receipt.itemType}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-white print-text-dark text-sm">
                      ₹{receipt.amountInr}.00
                    </td>
                  </tr>
                  <tr className="bg-slate-800/20 print-bg-slate">
                    <td colSpan={2} className="py-2.5 px-4 text-right text-slate-400 print-text-muted">
                      Tax Classification:
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-300 print-text-muted">
                      Payment receipt (not a GST invoice)
                    </td>
                  </tr>
                  <tr className="bg-indigo-950/20 print-bg-slate border-t border-indigo-500/30 print-border">
                    <td colSpan={2} className="py-3 px-4 text-right font-bold text-white print-text-dark text-sm">
                      Total Amount Paid:
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-extrabold text-emerald-400 print-text-dark text-base">
                      ₹{receipt.amountInr}.00
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="pt-4 border-t border-slate-800 print-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center space-x-1 text-slate-400 print-text-muted">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="font-semibold text-slate-300 print-text-dark">Receipt Verification Seal:</span>
                </div>
                <p className="font-mono text-[11px] text-slate-400 print-text-muted break-all">
                  {receipt.verificationHash}
                </p>
                <p className="text-[11px] text-slate-400 print-text-muted leading-relaxed">
                  Refund policy: Eligible within 7 days if less than 20% of purchased content is completed (via My Purchases or support.privatetoolbox@gmail.com).
                </p>
              </div>

              <div className="no-print flex items-center space-x-2 shrink-0">
                <button
                  onClick={handleCopyReceiptId}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 border border-slate-700 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied ID' : 'Copy ID'}</span>
                </button>

                <button
                  onClick={handleDownloadHtml}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-lg shadow-indigo-600/30 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
