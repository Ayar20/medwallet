"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { koboToNaira } from "@/lib/utils/money";
import {
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Building,
  User,
  ArrowRight,
  Send,
  XCircle,
  Clock,
  Sparkles,
  ShieldCheck,
  Check,
} from "lucide-react";

export default function AdminRefundsPage() {
  const [refunds, setRefunds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const loadRefunds = () => {
    setLoading(true);
    fetch("/api/admin/refunds")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setRefunds(json.refunds || []);
        }
      })
      .catch(() => setError("Failed to load refund requests"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRefunds();
  }, []);

  const handleApprove = async (id: string) => {
    setProcessingId(id);
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/admin/refunds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refundId: id,
          action: "APPROVE",
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Failed to disburse NIP payout");
        return;
      }

      setSuccessMsg(
        `NIP Payout Disbursed! Reference: ${json.receipt?.nipReference}. Atomic double-entry ledger balanced.`
      );
      loadRefunds();
    } catch (err) {
      setError("Network error communicating with payment switch");
    } finally {
      setProcessingId(null);
    }
  };

  const queuedRefunds = refunds.filter((r) => r.status === "QUEUED");
  const completedRefunds = refunds.filter((r) => r.status === "COMPLETED");

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-8">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold text-amber-300 uppercase tracking-wider">
              Statutory Consumer Protection
            </span>
            <span className="text-[11px] text-white/50 font-mono">PILOT_MODE=non_pooled_voucher</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Clause 5 Refund Reconciliation</h1>
          <p className="text-xs text-white/60 mt-0.5">
            Admin disbursement switch for unspent individual health voucher refunds (guaranteed 72h SLA).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadRefunds}
            className="px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-white transition-all flex items-center gap-2 text-xs font-bold min-h-tap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
            <span>Refresh Queue</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-white text-xs flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-amber-300">Disbursement Alert</p>
            <p className="mt-0.5 leading-relaxed text-white/80">{error}</p>
          </div>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-white text-xs flex items-start gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-emerald-300">Settlement Confirmed</p>
            <p className="mt-0.5 leading-relaxed text-white/80">{successMsg}</p>
          </div>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#111114] border border-white/10 rounded-2xl p-5 shadow-lg">
          <span className="text-[10px] text-white/50 uppercase font-bold tracking-wider">
            Pending Queue (SLA: 72h)
          </span>
          <p className="text-3xl font-mono font-black text-amber-400 mt-1">{queuedRefunds.length}</p>
          <p className="text-[11px] text-white/40 mt-1">Awaiting 1-click NIP disbursement</p>
        </div>
        <div className="bg-[#111114] border border-white/10 rounded-2xl p-5 shadow-lg">
          <span className="text-[10px] text-white/50 uppercase font-bold tracking-wider">
            Disbursed via NIP
          </span>
          <p className="text-3xl font-mono font-black text-emerald-400 mt-1">{completedRefunds.length}</p>
          <p className="text-[11px] text-white/40 mt-1">100% atomic ledger reconciled</p>
        </div>
        <div className="bg-[#111114] border border-white/10 rounded-2xl p-5 shadow-lg">
          <span className="text-[10px] text-white/50 uppercase font-bold tracking-wider">
            Settlement Escrow
          </span>
          <p className="text-base font-bold text-white mt-2">Segregated Beta Escrow</p>
          <p className="text-[11px] text-emerald-400 mt-0.5">Providus Bank MFB Custody</p>
        </div>
      </div>

      {/* Section 1: Queued Requests */}
      <div className="bg-[#111114] border border-white/10 rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            Queued Refund Requests Awaiting Payout
          </h2>
          <span className="text-xs text-amber-300 font-bold px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">
            {queuedRefunds.length} Actionable
          </span>
        </div>

        {queuedRefunds.length === 0 ? (
          <div className="py-10 text-center text-xs text-white/40">
            No pending refund requests in the queue. All enrollees are balanced.
          </div>
        ) : (
          <div className="space-y-3">
            {queuedRefunds.map((r) => (
              <div
                key={r.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-amber-500/30 flex flex-wrap items-center justify-between gap-4 transition-all hover:border-amber-500/50"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{r.enrolleeName}</span>
                    <span className="text-[10px] font-mono text-amber-300 font-bold px-1.5 py-0.5 rounded bg-white/5">
                      ID: {r.enrolleeCode}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 text-[10px] font-bold text-amber-300 uppercase">
                      {r.status}
                    </span>
                  </div>
                  <p className="text-xs text-white/70">
                    Bank: <strong>{r.bankName}</strong> • NUBAN: <span className="font-mono text-white font-bold">{r.accountNumber}</span> ({r.accountName})
                  </p>
                  <p className="text-[11px] text-white/40">
                    Requested: {new Date(r.createdAt).toLocaleString()} • Phone: {r.enrolleePhone}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-base font-black text-emerald-400 block">
                      {koboToNaira(r.netPayoutKobo)}
                    </span>
                    <span className="text-[10px] text-white/40">
                      Fee: {koboToNaira(r.transferFeeKobo)}
                    </span>
                  </div>

                  <button
                    onClick={() => handleApprove(r.id)}
                    disabled={processingId === r.id}
                    className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-40 text-white text-xs font-extrabold px-5 py-3 rounded-xl min-h-tap flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{processingId === r.id ? "Disbursing via NIP..." : "Approve & Disburse"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Completed Settlements */}
      <div className="bg-[#111114] border border-white/10 rounded-3xl p-6 shadow-xl space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider border-b border-white/10 pb-3">
          Completed NIP Disbursements (Double-Entry Reconciled)
        </h2>

        {completedRefunds.length === 0 ? (
          <div className="py-8 text-center text-xs text-white/40">
            No completed refunds logged yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {completedRefunds.map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-bold text-white">{r.enrolleeName}</span>
                    <span className="font-mono text-white/60 text-[11px]">NIP REF: {r.nipReference}</span>
                  </div>
                  <p className="text-[11px] text-white/40 mt-1">
                    {r.bankName} • {r.accountNumber} • Disbursed: {new Date(r.processedAt).toLocaleString()}
                  </p>
                </div>

                <div className="text-right">
                  <span className="font-bold text-emerald-400 block text-sm">{koboToNaira(r.netPayoutKobo)}</span>
                  <span className="text-[10px] text-white/40 uppercase font-mono">Balanced</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
