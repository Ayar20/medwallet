"use client";

import { useState } from "react";
import {
  Wallet,
  Copy,
  Check,
  Building,
  RefreshCw,
  Hash,
  ShieldCheck,
  ChevronRight,
  ArrowUpRight,
  Sparkles,
  PhoneCall,
  CreditCard,
  Wifi,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function WalletPage() {
  const [copiedNuban, setCopiedNuban] = useState(false);
  const [autoDebitFrequency, setAutoDebitFrequency] = useState<"weekly" | "monthly">("weekly");
  const [ussdModal, setUssdModal] = useState<string | null>(null);

  const virtualNuban = "9920884921";
  const bankName = "Providus Bank / MedWallet MFB";
  const accountName = "CareRail / Adaeze Okonkwo";

  const handleCopyNuban = () => {
    navigator.clipboard.writeText(virtualNuban);
    setCopiedNuban(true);
    setTimeout(() => setCopiedNuban(false), 2000);
  };

  return (
    <div className="space-y-6 pb-8 max-w-3xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            NIP Instant Inward Settlement
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Funding & Mandate Controls</h1>
          <p className="text-xs text-white/60 mt-0.5">
            Dedicated automated collection accounts & zero-fee instant bank top-ups.
          </p>
        </div>

        <Link
          href="/wallet/refund"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold transition-all self-start sm:self-auto"
        >
          <span>Clause 5 Refund</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Luxury Metallic Virtual Debit / Top-Up Card */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-7 border border-white/10 shadow-2xl bg-gradient-to-br from-[#121c16] via-[#0d1410] to-[#070908]">
        {/* Specular Ambient Glow */}
        <div className="absolute -top-24 -right-24 w-60 h-60 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

        {/* Card Header */}
        <div className="relative z-10 flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center p-1.5 shadow-inner">
              <Image
                src="/logo.png"
                alt="MedWallet"
                width={32}
                height={32}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Dedicated Collection NUBAN
              </p>
              <h2 className="text-sm font-bold text-white tracking-tight">{bankName}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Wifi className="w-5 h-5 text-white/40 rotate-90" />
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-white/80 uppercase">
              Instant NIP
            </span>
          </div>
        </div>

        {/* Chip & Monospace Account Number */}
        <div className="relative z-10 space-y-4">
          {/* EMV Chip Graphic */}
          <div className="flex items-center justify-between">
            <div className="w-11 h-8 rounded-md bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 p-0.5 shadow-md">
              <div className="w-full h-full rounded-[4px] border border-amber-700/60 grid grid-cols-2 grid-rows-2 opacity-80" />
            </div>

            <button
              onClick={handleCopyNuban}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              {copiedNuban ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-bold">NUBAN Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-white/80" />
                  <span>Copy NUBAN</span>
                </>
              )}
            </button>
          </div>

          {/* Large Card Digits */}
          <div>
            <p className="text-[10px] uppercase tracking-wider text-white/40 mb-1">Virtual Account Number</p>
            <div className="flex items-baseline gap-3">
              <p className="text-3xl sm:text-4xl font-mono font-black text-white tracking-widest drop-shadow-sm">
                {virtualNuban.slice(0, 4)} {virtualNuban.slice(4, 8)} {virtualNuban.slice(8)}
              </p>
            </div>
          </div>

          {/* Card Footer: Account Name & Expiry */}
          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
            <div>
              <p className="text-[10px] uppercase text-white/40 font-medium">Beneficiary Name</p>
              <p className="font-bold text-white uppercase tracking-wide">{accountName}</p>
            </div>

            <div className="text-right">
              <p className="text-[10px] uppercase text-white/40 font-medium">Cadence</p>
              <p className="font-mono font-bold text-emerald-400 uppercase">PERPETUAL / ACTIVE</p>
            </div>
          </div>
        </div>
      </div>

      {/* Transfer Guidance Callout */}
      <div className="bg-[#111114] border border-white/10 rounded-2xl p-4 flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
          <Building className="w-4 h-4" />
        </div>
        <div className="text-xs text-white/70 space-y-1">
          <p className="font-semibold text-white">How Bank Transfer Top-Up Works</p>
          <p className="leading-relaxed">
            Open any banking app (<strong>GTBank, Zenith, Kuda, OPay, Moniepoint, PalmPay</strong>) and transfer funds to 
            <span className="text-white font-mono font-bold mx-1">Providus Bank / 9920884921</span>. 
            Transfers credit your active coverage wallet in under 3 seconds with zero transaction fees.
          </p>
        </div>
      </div>

      {/* Direct Debit Auto-Mandate Section */}
      <div className="bg-[#111114] border border-white/10 rounded-3xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-center justify-center">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Direct Debit Standing Order</h2>
              <p className="text-[11px] text-white/60">Automated micro-deductions preserve your 100% copay discount</p>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold">
            Mandate Active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setAutoDebitFrequency("weekly")}
            className={`p-4 rounded-2xl border text-left min-h-tap transition-all relative ${
              autoDebitFrequency === "weekly"
                ? "bg-emerald-950/20 border-emerald-500 text-white shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/30"
                : "bg-white/[0.02] border-white/5 text-white/70 hover:border-white/15"
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-extrabold text-white">Weekly ₦500</p>
              {autoDebitFrequency === "weekly" && (
                <div className="w-5 h-5 rounded-full bg-emerald-500 text-black flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
              )}
            </div>
            <p className="text-xs text-white/50 mt-1">Debited Fridays at 06:00 AM</p>
            <p className="text-[11px] text-emerald-400 font-semibold mt-2">Recommended for Micro-earners</p>
          </button>

          <button
            type="button"
            onClick={() => setAutoDebitFrequency("monthly")}
            className={`p-4 rounded-2xl border text-left min-h-tap transition-all relative ${
              autoDebitFrequency === "monthly"
                ? "bg-emerald-950/20 border-emerald-500 text-white shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/30"
                : "bg-white/[0.02] border-white/5 text-white/70 hover:border-white/15"
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-extrabold text-white">Monthly ₦2,000</p>
              {autoDebitFrequency === "monthly" && (
                <div className="w-5 h-5 rounded-full bg-emerald-500 text-black flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
              )}
            </div>
            <p className="text-xs text-white/50 mt-1">Debited 1st of every calendar month</p>
            <p className="text-[11px] text-white/60 font-semibold mt-2">Best for salary and gig workers</p>
          </button>
        </div>
      </div>

      {/* One-Tap USSD Push Dialers */}
      <div className="bg-[#111114] border border-white/10 rounded-3xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 text-white flex items-center justify-center">
              <Hash className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Instant USSD Push (*737#, *901#, *919#)</h2>
              <p className="text-[11px] text-white/60">No internet required — dial directly from your smartphone or feature phone</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { bank: "GTBank", code: "*737*50*500*9920884921#", tag: "*737#" },
            { bank: "Access Bank", code: "*901*500*9920884921#", tag: "*901#" },
            { bank: "UBA", code: "*919*500*9920884921#", tag: "*919#" },
            { bank: "Zenith Bank", code: "*966*500*9920884921#", tag: "*966#" },
          ].map((item) => (
            <button
              key={item.bank}
              type="button"
              onClick={() => setUssdModal(item.code)}
              className="p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-amber-500/40 text-center min-h-tap transition-all group"
            >
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/5 text-amber-300 border border-white/10 block w-fit mx-auto mb-1.5 group-hover:border-amber-500/30">
                {item.tag}
              </span>
              <p className="text-xs font-bold text-white">{item.bank}</p>
              <p className="text-[10px] text-white/50 mt-0.5">Top up ₦500</p>
            </button>
          ))}
        </div>
      </div>

      {/* Statutory Clause 5 Protection Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 via-[#1a140f] to-amber-500/5 border border-amber-500/30 rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3 h-3" />
            Statutory Clause 5 Guarantee
          </div>
          <h3 className="text-base font-extrabold text-white">100% Refundable Unspent Funds</h3>
          <p className="text-xs text-white/60 leading-relaxed max-w-xl">
            As a non-pooled prepaid health voucher program, your unutilized balance is never forfeited. 
            Request an immediate NIP bank transfer back to your verified account anytime within 3 business days.
          </p>
        </div>

        <Link
          href="/wallet/refund"
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs inline-flex items-center justify-center gap-2 shrink-0 transition-all shadow-lg shadow-amber-500/20 min-h-tap"
        >
          <span>Request Refund</span>
          <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
        </Link>
      </div>

      {/* USSD Modal */}
      {ussdModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#121216] border border-white/15 rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
              <PhoneCall className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-bold text-white">USSD Payment String</h3>
              <p className="text-xs text-white/60 mt-1">Tap below to open your phone dialer with this exact string:</p>
            </div>

            <div className="bg-black/60 p-3.5 rounded-xl border border-white/10 font-mono text-base text-amber-300 font-bold break-all select-all">
              {ussdModal}
            </div>

            <a
              href={`tel:${encodeURIComponent(ussdModal)}`}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-extrabold py-3.5 rounded-2xl min-h-tap transition-all shadow-lg shadow-emerald-500/20 text-xs"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Dial Directly on Phone</span>
            </a>

            <button
              onClick={() => setUssdModal(null)}
              className="text-xs text-white/50 hover:text-white transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
