"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { koboToNaira } from "@/lib/utils/money";
import {
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Building,
  CheckCircle2,
  Lock,
  ArrowRight,
  HelpCircle,
  Sparkles,
  Building2,
  PhoneCall,
  Check,
} from "lucide-react";

const NIGERIAN_BANKS = [
  { code: "058", name: "Guaranty Trust Bank (GTBank)" },
  { code: "011", name: "First Bank of Nigeria" },
  { code: "057", name: "Zenith Bank" },
  { code: "033", name: "United Bank for Africa (UBA)" },
  { code: "214", name: "First City Monument Bank (FCMB)" },
  { code: "035", name: "Wema Bank" },
  { code: "101", name: "Providus Bank" },
  { code: "090267", name: "Kuda Bank" },
  { code: "090405", name: "Moniepoint MFB" },
  { code: "100004", name: "OPay" },
];

export default function RefundPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bankCode, setBankCode] = useState("058");
  const [accountNumber, setAccountNumber] = useState("");
  const [verifyingAccount, setVerifyingAccount] = useState(false);
  const [accountResolution, setAccountResolution] = useState<any>(null);
  const [amountNaira, setAmountNaira] = useState("");
  const [step, setStep] = useState<"details" | "otp" | "success">("details");
  const [otpCode, setOtpCode] = useState("");
  const [activeRequestId, setActiveRequestId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/wallet/refund")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setData(json);
          // Default pre-fill max refundable
          const maxNaira = (json.maxRefundableKobo / 100).toFixed(2);
          setAmountNaira(maxNaira);
        }
      })
      .catch(() => setError("Failed to load refundable balance"))
      .finally(() => setLoading(false));
  }, []);

  const handleVerifyAccount = async (acct: string, bank: string) => {
    setAccountNumber(acct);
    if (acct.length === 10) {
      setVerifyingAccount(true);
      setError("");
      try {
        const res = await fetch("/api/wallet/refund/resolve-account", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accountNumber: acct,
            bankCode: bank,
            enrolleeId: data?.enrolleeId || "u1111111-1111-1111-1111-111111111111",
          }),
        });
        const json = await res.json();
        if (json.success) {
          setAccountResolution(json);
        } else {
          setError(json.message || "Failed to verify account name");
          setAccountResolution(null);
        }
      } catch (err) {
        setError("Error communicating with NIBSS name enquiry service");
      } finally {
        setVerifyingAccount(false);
      }
    } else {
      setAccountResolution(null);
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountResolution || !accountResolution.nameMatched) {
      setError("A verified account matching the registered enrollee name is required.");
      return;
    }

    const numericAmountKobo = Math.round(parseFloat(amountNaira || "0") * 100);
    if (isNaN(numericAmountKobo) || numericAmountKobo <= 0) {
      setError("Please enter a valid refund amount.");
      return;
    }

    if (numericAmountKobo > data?.maxRefundableKobo) {
      setError(`Maximum refundable amount is ${koboToNaira(data?.maxRefundableKobo)}`);
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const selectedBank = NIGERIAN_BANKS.find((b) => b.code === bankCode);
      const res = await fetch("/api/wallet/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REQUEST_OTP",
          enrolleeId: data.enrolleeId,
          amountKobo: numericAmountKobo,
          bankCode,
          bankName: selectedBank?.name || "Bank",
          accountNumber,
          accountName: accountResolution.accountName,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Failed to request OTP");
        return;
      }

      setActiveRequestId(json.requestId);
      if (json.mockOtp) {
        setOtpCode(json.mockOtp);
      }
      setStep("otp");
    } catch (err) {
      setError("Network timeout requesting SMS OTP");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmOtp = async () => {
    if (!otpCode || otpCode.length !== 4) {
      setError("Please enter the 4-digit SMS OTP sent to your phone.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/wallet/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CONFIRM_OTP",
          enrolleeId: data.enrolleeId,
          requestId: activeRequestId,
          otpCode,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Authorization failed");
        return;
      }

      setStep("success");
    } catch (err) {
      setError("Network timeout confirming refund");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-8 max-w-lg md:max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/wallet"
          className="p-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider mb-0.5">
            <ShieldCheck className="w-3 h-3" />
            Clause 5 Consumer Rights
          </div>
          <h1 className="text-xl font-black text-white tracking-tight">Voucher Refund Request</h1>
          <p className="text-xs text-white/60">Guaranteed unspent balance settlement within 3 business days</p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-white text-xs flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-amber-300">Notice</p>
            <p className="mt-0.5 leading-relaxed text-white/80">{error}</p>
          </div>
        </div>
      )}

      {/* Refundable Balance Card */}
      <div className="bg-[#111114] border border-emerald-500/40 rounded-3xl p-6 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">
            Available Refundable Balance
          </span>
          <span className="text-[10px] font-bold text-emerald-400 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30">
            100% Refundable
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {koboToNaira(data?.maxRefundableKobo || 0)}
          </span>
          <span className="text-xs text-white/50">net of NIBSS fee (₦53.75)</span>
        </div>

        {data?.hasPendingClaimLock && (
          <div className="p-3 rounded-2xl bg-white/[0.02] border border-amber-500/30 flex items-center gap-2.5 text-xs text-amber-300">
            <Lock className="w-4 h-4 shrink-0" />
            <span>₦{(data.lockedKobo / 100).toFixed(2)} temporarily locked due to an active clinic authorization.</span>
          </div>
        )}
      </div>

      {/* Step 1: Account Details & Bank Selection */}
      {step === "details" && (
        <form onSubmit={handleRequestOtp} className="space-y-4">
          <div className="bg-[#111114] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-4 shadow-2xl">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              1. Enrollee Verified Bank Account
            </h2>

            <div>
              <label className="text-[10px] text-white/60 uppercase font-bold tracking-wider block mb-1.5">Destination Bank</label>
              <select
                value={bankCode}
                onChange={(e) => {
                  setBankCode(e.target.value);
                  if (accountNumber) handleVerifyAccount(accountNumber, e.target.value);
                }}
                className="w-full bg-[#1c1c22] border border-white/10 focus:border-emerald-500 rounded-2xl px-4 py-3.5 text-sm text-white focus:outline-none min-h-tap"
              >
                {NIGERIAN_BANKS.map((b) => (
                  <option key={b.code} value={b.code} className="bg-[#1c1c22] text-white">
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] text-white/60 uppercase font-bold tracking-wider">10-Digit NUBAN Account</label>
                {verifyingAccount && (
                  <span className="text-[11px] text-amber-300 animate-pulse font-mono font-semibold">
                    Querying NIBSS Name Enquiry...
                  </span>
                )}
              </div>
              <input
                type="text"
                maxLength={10}
                required
                value={accountNumber}
                onChange={(e) => handleVerifyAccount(e.target.value.replace(/\D/g, ""), bankCode)}
                placeholder="0123456789"
                className="w-full bg-white/[0.03] border border-white/10 focus:border-emerald-500 rounded-2xl px-4 py-3.5 text-sm font-mono tracking-widest text-white focus:outline-none min-h-tap"
              />
            </div>

            {/* Resolved Account Match Card */}
            {accountResolution && (
              <div
                className={`p-4 rounded-2xl border space-y-1.5 ${
                  accountResolution.nameMatched
                    ? "bg-emerald-500/10 border-emerald-500/40 text-white"
                    : "bg-amber-500/15 border-amber-500/40 text-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                    NIBSS Name Enquiry Verification
                  </span>
                  {accountResolution.nameMatched ? (
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Name Match Verified
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-amber-300">Name Mismatch</span>
                  )}
                </div>
                <p className="text-base font-bold text-white">{accountResolution.accountName}</p>
                <p className="text-xs text-white/60">Registered Enrollee Name: {accountResolution.registeredName}</p>
              </div>
            )}

            <div>
              <label className="text-[10px] text-white/60 uppercase font-bold tracking-wider block mb-1.5">Refund Amount (₦)</label>
              <input
                type="number"
                step="0.01"
                required
                value={amountNaira}
                onChange={(e) => setAmountNaira(e.target.value)}
                placeholder="10000.00"
                className="w-full bg-white/[0.03] border border-white/10 focus:border-emerald-500 rounded-2xl px-4 py-3.5 text-lg font-mono font-bold text-white focus:outline-none min-h-tap"
              />
              <p className="text-[11px] text-white/50 mt-1.5">
                Standard NIBSS interbank switch fee: <strong>₦53.75</strong>
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !accountResolution?.nameMatched}
            className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-40 text-white font-extrabold py-4 rounded-2xl min-h-tap transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm"
          >
            {submitting ? "Sending SMS OTP..." : "Continue with SMS Authorization"}
          </button>
        </form>
      )}

      {/* Step 2: 4-Digit Termii SMS OTP Authorization */}
      {step === "otp" && (
        <div className="bg-[#111114] border border-emerald-500/50 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
          <div>
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
              Authorize Refund Payout
            </span>
            <h2 className="text-lg font-bold text-white mt-1">Confirm 4-Digit Security Code</h2>
            <p className="text-xs text-white/60 mt-0.5">
              Enter the security code sent to your registered Nigerian phone number.
            </p>
          </div>

          <div className="bg-white/[0.02] rounded-2xl p-4 border border-white/10 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-white/60">Refund Amount:</span>
              <span className="font-bold text-white">₦{parseFloat(amountNaira).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">Gateway Fee:</span>
              <span className="text-white/60">₦53.75</span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2 font-bold text-sm">
              <span className="text-emerald-400">Net Destination Payout:</span>
              <span className="text-emerald-400 font-mono">₦{(parseFloat(amountNaira) - 53.75).toFixed(2)}</span>
            </div>
            <div className="text-[11px] text-white/50 pt-1">
              Destination: {accountResolution?.accountName} ({accountNumber})
            </div>
          </div>

          <input
            type="text"
            maxLength={4}
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
            placeholder="• • • •"
            className="w-full bg-black border-2 border-white/20 focus:border-emerald-500 rounded-2xl px-4 py-4 text-3xl font-mono tracking-[0.4em] text-white text-center focus:outline-none min-h-tap"
          />

          <button
            onClick={handleConfirmOtp}
            disabled={submitting || otpCode.length !== 4}
            className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-40 text-white font-extrabold py-4 rounded-2xl min-h-tap transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm"
          >
            {submitting ? "Queueing Refund Request..." : "Confirm & Submit Refund Request"}
          </button>
        </div>
      )}

      {/* Step 3: Success Screen */}
      {step === "success" && (
        <div className="bg-[#111114] border border-emerald-500/60 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
            <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
          </div>

          <div>
            <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-black uppercase tracking-widest mb-1.5 border border-emerald-500/30">
              Refund Request Queued
            </span>
            <h2 className="text-2xl font-black text-white">Disbursement Scheduled</h2>
            <p className="text-xs text-white/60 mt-1 max-w-sm mx-auto">
              Pursuant to Clause 5, unspent funds will be deposited to your verified account within 3 business days.
            </p>
          </div>

          <div className="bg-white/[0.02] rounded-2xl p-4 text-left border border-white/10 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-white/60">Destination Account:</span>
              <span className="font-mono text-white font-bold">{accountNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">Beneficiary:</span>
              <span className="text-white font-bold">{accountResolution?.accountName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">Scheduled SLA:</span>
              <span className="text-emerald-400 font-bold">Within 72 Hours (NIP Settlement)</span>
            </div>
          </div>

          <Link
            href="/wallet"
            className="w-full inline-block bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-extrabold py-4 rounded-2xl min-h-tap transition-all shadow-xl shadow-emerald-500/20 text-sm"
          >
            Return to Wallet
          </Link>
        </div>
      )}
    </div>
  );
}
