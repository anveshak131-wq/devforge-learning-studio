import React, { useEffect, useState } from 'react';
import {
  IndianRupee,
  RefreshCw,
  Search,
  Download,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Crown,
  Users,
  Award,
  FileSpreadsheet,
  Plus,
  Clock,
  ShieldCheck,
} from 'lucide-react';

interface AdminCommerceTabProps {
  onShowToast?: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminCommerceTab: React.FC<AdminCommerceTabProps> = ({ onShowToast }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refundError, setRefundError] = useState<string | null>(null);
  const [refundSuccessMsg, setRefundSuccessMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [busyActionId, setBusyActionId] = useState<string | null>(null);

  // Manual support-email refund request form
  const [manualLookup, setManualLookup] = useState('');
  const [manualReason, setManualReason] = useState('');
  const [manualSubmitting, setManualSubmitting] = useState(false);

  const loadCommerce = async (qStr: string = searchQuery) => {
    setLoading(true);
    setError(null);
    try {
      const qs = qStr.trim() ? `?q=${encodeURIComponent(qStr.trim())}` : '';
      const res = await fetch(`/api/admin/commerce${qs}`, { credentials: 'include' });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error || 'Failed to load commerce telemetry.');
      } else {
        setData(json);
      }
    } catch (err: any) {
      setError(err?.message || 'Network error loading admin commerce data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCommerce('');
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadCommerce(searchQuery);
  };

  const handleExportCsv = (type: 'orders' | 'refunds') => {
    window.open(`/api/admin/commerce?export=${type}`, '_blank', 'noopener,noreferrer');
  };

  const runRefundAction = async (payload: any, busyKey: string) => {
    setBusyActionId(busyKey);
    setRefundError(null);
    setRefundSuccessMsg(null);
    try {
      const res = await fetch('/api/admin/refunds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        const msg = json?.error || 'Refund action failed.';
        setRefundError(msg);
        onShowToast?.(msg, 'error');
      } else {
        const msg = json.message || 'Refund action completed.';
        setRefundSuccessMsg(msg);
        onShowToast?.(msg, 'success');
        await loadCommerce(searchQuery);
      }
    } catch (err: any) {
      const msg = err?.message || 'Network error performing refund action.';
      setRefundError(msg);
      onShowToast?.(msg, 'error');
    } finally {
      setBusyActionId(null);
    }
  };

  const handleApproveRefundRequest = (req: any) => {
    const note = window.prompt(
      `Approve Razorpay refund for ${req.user_email} (${req.receipt_number || req.order_id})?\nEnter approval note:`,
      req.eligible ? 'Eligible 7-day / <20% completion refund approved' : 'Admin approved goodwill/support refund'
    );
    if (!note || !note.trim()) return;
    runRefundAction({ action: 'approve_refund', refundRequestId: req.id, adminNote: note.trim() }, req.id);
  };

  const handleRejectRefundRequest = (req: any) => {
    const note = window.prompt(
      `Reject refund request from ${req.user_email}? Enter reason shown in audit log:`,
      'Does not meet 7-day / <20% completion policy'
    );
    if (!note || !note.trim()) return;
    runRefundAction({ action: 'reject_refund', refundRequestId: req.id, adminNote: note.trim() }, req.id);
  };

  const handleDirectOrderRefund = (ord: any) => {
    const note = window.prompt(
      `Initiate full Razorpay refund of ₹${ord.amount_inr} for ${ord.user_email} (${ord.receipt_number || ord.id})? Enter reason:`,
      'Customer support email refund'
    );
    if (!note || !note.trim()) return;
    runRefundAction(
      { action: 'approve_refund', orderId: ord.id, paymentId: ord.payment_id, adminNote: note.trim() },
      ord.id
    );
  };

  const handleManualSupportRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualLookup.trim() || manualReason.trim().length < 5) {
      onShowToast?.('Enter a receipt #, order ID, or payment ID and a reason (min 5 chars).', 'error');
      return;
    }
    setManualSubmitting(true);
    await runRefundAction(
      {
        action: 'manual_request',
        receiptNumber: manualLookup.trim(),
        reason: manualReason.trim(),
      },
      'manual_form'
    );
    setManualSubmitting(false);
    setManualLookup('');
    setManualReason('');
  };

  const m = data?.metrics;
  const founder = m?.founder;

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header & Exports */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <IndianRupee className="w-5 h-5 text-emerald-400" />
            <span>Revenue, Orders, Refunds &amp; Founder Ledger</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Live D1 source-of-truth financial telemetry, Razorpay refund workflows, Founder cap, and compliance exports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleExportCsv('orders')}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5 transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export Orders CSV</span>
          </button>
          <button
            onClick={() => handleExportCsv('refunds')}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>Export Refunds CSV</span>
          </button>
          <button
            onClick={() => loadCommerce(searchQuery)}
            disabled={loading}
            className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white flex items-center gap-1.5 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {refundError && (
        <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="font-bold text-rose-300">Razorpay Refund Action Rejected</div>
              <div className="font-mono break-all">{refundError}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRefundError(null)}
            className="text-rose-300 underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {refundSuccessMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{refundSuccessMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setRefundSuccessMsg(null)}
            className="text-emerald-300 underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by buyer email, Razorpay payment ID (pay_...), order ID, or receipt # (DF-2026-...)"
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
        >
          Search Ledger
        </button>
      </form>

      {/* Primary Financial & Learning KPI Grid */}
      {m && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-mono">Revenue Today (IST)</span>
            <p className="text-2xl font-black text-emerald-400 font-mono">₹{m.revenueTodayInr}</p>
            <p className="text-[11px] text-slate-500">This Month: ₹{m.revenueMonthInr}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-mono">Net Active Revenue</span>
            <p className="text-2xl font-black text-white font-mono">₹{m.netRevenueInr}</p>
            <p className="text-[11px] text-slate-500">
              Refunded: ₹{m.refundedTotalInr} ({m.refundsProcessed} done, {m.refundsPending} pending)
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-mono flex items-center gap-1">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              Founder Pass (₹499 → ₹999)
            </span>
            <p className="text-2xl font-black text-amber-300 font-mono">
              {founder ? `${founder.founderSpotsLeft} / ${founder.founderLimit} Left` : '—'}
            </p>
            <p className="text-[11px] text-slate-500">
              {founder?.founderBuyersUsed || 0} active non-refunded founder buyers
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
            <span className="text-[11px] text-slate-400 uppercase font-mono flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              Orders &amp; Learners
            </span>
            <p className="text-2xl font-black text-cyan-300 font-mono">
              {m.ordersPaid} Paid <span className="text-xs text-rose-400">/ {m.paymentsFailed} Failed</span>
            </p>
            <p className="text-[11px] text-slate-500">
              Active 7d: {m.activeLearners7d}/{m.totalLearners} • Exam Pass: {m.examPassRatePercent}% ({m.examAttemptsCount})
            </p>
          </div>
        </div>
      )}

      {/* Top Courses + Record Support Email Refund */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-indigo-400" />
            <span>Top Purchased Courses</span>
          </h3>
          {!data?.topCourses?.length ? (
            <p className="text-xs text-slate-500">No completed course purchases recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {data.topCourses.map((c: any) => (
                <div
                  key={c.courseId}
                  className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-950/60 border border-slate-800"
                >
                  <span className="font-mono text-slate-200">{c.courseId}</span>
                  <span className="font-bold text-indigo-300">{c.purchases} purchase(s)</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleManualSupportRequest}
          className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3"
        >
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Record Support-Email Refund Request</span>
          </h3>
          <p className="text-[11px] text-slate-400">
            Log a refund request received at support.privatetoolbox@gmail.com to check 7-day / &lt;20% completion eligibility and approve via Razorpay.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={manualLookup}
              onChange={(e) => setManualLookup(e.target.value)}
              placeholder="Receipt DF-2026-... or pay_... or ord_..."
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
            <input
              type="text"
              value={manualReason}
              onChange={(e) => setManualReason(e.target.value)}
              placeholder="Reason from buyer email"
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
          <button
            type="submit"
            disabled={manualSubmitting}
            className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs font-bold transition disabled:opacity-50"
          >
            {manualSubmitting ? 'Recording...' : 'Record Refund Request'}
          </button>
        </form>
      </div>

      {/* Refund Requests Queue */}
      <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-amber-400" />
            <span>Refund Requests ({data?.refundRequests?.length || 0})</span>
          </h3>
          <span className="text-[11px] text-slate-400">
            Access revokes only after Razorpay confirms status = processed
          </span>
        </div>

        {!data?.refundRequests?.length ? (
          <p className="text-xs text-slate-500">No refund requests found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 pr-3">Buyer / Receipt</th>
                  <th className="py-2 pr-3">Item &amp; Amount</th>
                  <th className="py-2 pr-3">Completion</th>
                  <th className="py-2 pr-3">Reason</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {data.refundRequests.map((req: any) => (
                  <tr key={req.id}>
                    <td className="py-3 pr-3">
                      <div className="font-mono text-white">{req.user_email}</div>
                      <div className="text-[11px] font-mono text-indigo-300">
                        {req.receipt_number || req.order_id} • {req.payment_id}
                      </div>
                      <div className="text-[10px] text-slate-500">{req.source} • {req.created_at}</div>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="text-slate-200 font-semibold">{req.item_title || req.product_code}</div>
                      <div className="font-mono text-emerald-400">₹{req.amount_inr || 0}</div>
                    </td>
                    <td className="py-3 pr-3 font-mono">
                      <div>{req.completion_percent}%</div>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded ${
                          req.eligible ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {req.eligible ? 'Policy Eligible' : 'Review Required'}
                      </span>
                    </td>
                    <td className="py-3 pr-3 max-w-xs text-slate-300">{req.reason}</td>
                    <td className="py-3 pr-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-800 text-slate-200 border border-slate-700">
                        {req.status} {req.rzp_refund_status ? `(${req.rzp_refund_status})` : ''}
                      </span>
                      {req.razorpay_refund_id && (
                        <div className="text-[10px] font-mono text-slate-500 mt-0.5">{req.razorpay_refund_id}</div>
                      )}
                    </td>
                    <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                      {req.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApproveRefundRequest(req)}
                            disabled={busyActionId === req.id}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold disabled:opacity-50"
                          >
                            Approve &amp; Refund
                          </button>
                          <button
                            onClick={() => handleRejectRefundRequest(req)}
                            disabled={busyActionId === req.id}
                            className="px-2.5 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white text-[11px] font-bold disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {req.razorpay_refund_id && req.rzp_refund_status !== 'processed' && (
                        <button
                          onClick={() =>
                            runRefundAction({ action: 'sync_refund', razorpayRefundId: req.razorpay_refund_id }, req.id)
                          }
                          disabled={busyActionId === req.id}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold disabled:opacity-50"
                        >
                          Sync Razorpay
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Orders & Payments Ledger */}
      <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Recent Orders &amp; Payments ({data?.orders?.length || 0})</span>
        </h3>
        {!data?.orders?.length ? (
          <p className="text-xs text-slate-500">No orders matching filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 pr-3">Receipt / Order</th>
                  <th className="py-2 pr-3">Buyer</th>
                  <th className="py-2 pr-3">Product / Courses</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">Progress</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {data.orders.map((ord: any) => (
                  <tr key={ord.id}>
                    <td className="py-3 pr-3 font-mono">
                      <div className="text-indigo-300 font-bold">{ord.receipt_number || ord.id}</div>
                      <div className="text-[10px] text-slate-400">{ord.payment_id || ord.razorpay_order_id}</div>
                      <div className="text-[10px] text-slate-500">{ord.issued_at_ist || ord.created_at}</div>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="text-slate-200 font-medium">{ord.full_name || 'Learner'}</div>
                      <div className="text-[11px] font-mono text-slate-400">{ord.user_email}</div>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="text-white font-semibold">{ord.item_title}</div>
                      {ord.selectedCourses?.length > 0 && (
                        <div className="text-[10px] font-mono text-slate-400">{ord.selectedCourses.join(', ')}</div>
                      )}
                      {ord.error_description && (
                        <div className="text-[10px] text-rose-300 mt-0.5">{ord.error_description}</div>
                      )}
                    </td>
                    <td className="py-3 pr-3 font-mono font-bold text-emerald-400">
                      ₹{ord.amount_inr}
                      {ord.is_founder ? <span className="ml-1 text-[10px] text-amber-300">(Founder)</span> : null}
                    </td>
                    <td className="py-3 pr-3 font-mono text-slate-300">{ord.completionPercent ?? 0}%</td>
                    <td className="py-3 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase border ${
                          ord.status === 'paid'
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                            : ord.status === 'refunded'
                            ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                            : ord.status === 'refund_pending'
                            ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {ord.status === 'paid' && ord.payment_id && (
                        <button
                          onClick={() => handleDirectOrderRefund(ord)}
                          disabled={busyActionId === ord.id}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-600/80 border border-slate-700 text-slate-200 hover:text-white text-[11px] font-semibold transition disabled:opacity-50"
                        >
                          Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Audit Log & Recent Users */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>D1 Commerce &amp; Entitlement Audit Log</span>
          </h3>
          <div className="max-h-72 overflow-y-auto space-y-2 text-xs">
            {(data?.auditLogs || []).map((log: any) => (
              <div key={log.id} className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-0.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span className="text-indigo-300 font-bold">{log.action}</span>
                  <span>{log.created_at}</span>
                </div>
                <div className="text-slate-200">{log.details}</div>
                <div className="text-[10px] text-slate-500 font-mono">
                  By: {log.admin_email} {log.target_email ? `→ ${log.target_email}` : ''}
                </div>
              </div>
            ))}
            {(!data?.auditLogs || data.auditLogs.length === 0) && (
              <p className="text-slate-500">No commerce audit events yet.</p>
            )}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Recent Registered Users</span>
          </h3>
          <div className="max-h-72 overflow-y-auto space-y-2 text-xs">
            {(data?.recentUsers || []).map((u: any) => (
              <div
                key={u.id}
                className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">{u.full_name || u.email}</div>
                  <div className="text-[11px] font-mono text-slate-400 truncate">{u.email}</div>
                </div>
                <div className="text-right text-[11px] font-mono shrink-0">
                  <div className="text-indigo-300">{u.total_xp} XP • {u.lessons_done} topics</div>
                  <div className="text-emerald-400">{u.paid_orders} order(s)</div>
                </div>
              </div>
            ))}
            {(!data?.recentUsers || data.recentUsers.length === 0) && (
              <p className="text-slate-500">No signed-in users recorded in D1 yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
