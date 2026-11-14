"use client";

import { useState, useEffect } from "react";
import { koboToNaira } from "@/lib/utils/money";
import {
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldAlert,
  ArrowRight,
  Send,
  Building,
  KeyRound,
  FileCheck2,
  RefreshCw,
  MessageCircle,
  Building2,
  CreditCard,
  Sparkles,
  Wifi,
  Receipt,
  UserCheck,
} from "lucide-react";

export default function ProviderTerminalPage() {
  const [query, setQuery] = useState("");
  const [patient, setPatient] = useState<any>(null);
  const [tariffs, setTariffs] = useState<any[]>([]);
  const [selectedTariff, setSelectedTariff] = useState<any>(null);
  const [providerId, setProviderId] = useState("pr111111-1111-1111-1111-111111111111"); // Covenant Pharmacy
  const [activeClaim, setActiveClaim] = useState<any>(null);
  const [otpInput, setOtpInput] = useState("");
  const [isOfflineTotp, setIsOfflineTotp] = useState(false);
  const [receipt, setReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"lookup" | "select_tariff" | "verify_otp" | "settled">("lookup");

  // Load standardized tariffs on mount
  useEffect(() => {
    fetch("/api/tariffs")
      .then((res) => res.json())
      .then((data) => setTariffs(data.tariffs || []));
  }, []);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/enrollees/lookup?q=${encodeURIComponent(query)}`);
      const json = await res.json();

      if (!res.ok || !json.success) {
        setError(json.message || "Enrollee not found in central registry");
        setPatient(null);
        setLoading(false);
        return;
      }

      setPatient(json.patient);
      setStep("select_tariff");
    } catch (err) {
      setError("Failed to query central enrollee registry");
    } finally {
      setLoading(false);
    }
  };

  const handleInitiateClaim = async (tariff: any) => {
    setSelectedTariff(tariff);
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/claims/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          policyId: patient.policyId,
          providerId,
          tariffId: tariff.id,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Claim adjudication denied by TPA engine");
        setLoading(false);
        return;
      }

      setActiveClaim(json.claim);
      // Auto-populate mock OTP for convenient demo testing
      if (json.claim.mockOtp) {
        setOtpInput(json.claim.mockOtp);
      }
      setStep("verify_otp");
    } catch (err) {
      setError("Network timeout initiating claim");
    } finally {
      setLoading(false);
    }
  };

  const handleAuthorizeClaim = async () => {
    if (!otpInput) {
      setError("Please enter the patient's authorization code");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/claims/authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          claimId: activeClaim.id,
          otpCode: otpInput,
          isOfflineTOTP: isOfflineTotp,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Settlement authorization rejected");
        setLoading(false);
        return;
      }

      setReceipt(json.receipt);
      setStep("settled");
    } catch (err) {
      setError("Error settling payment with provider NIP switch");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-8">
      {/* Provider Terminal Bar */}
      <div className="bg-[#111114] border border-white/10 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
                Active POS Care Terminal
              </span>
              <span className="px-1.5 py-0.2 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-white/60">
                TERMINAL: CP-WUSE2-01
              </span>
            </div>
            <h1 className="text-sm font-bold text-white">Covenant Pharmacy & Wellness (Abuja)</h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={`https://wa.me/${process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP_NUMBER || "234800002273"}?text=${encodeURIComponent("Provider Desk Inquiry: Need assistance with terminal CP-WUSE2-01.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
            <span>Support Desk</span>
          </a>
          <span className="px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-2 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            NIP Instant Payout Switch Ready
          </span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-white text-xs flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-amber-300">Terminal Alert</p>
            <p className="mt-0.5 leading-relaxed text-white/80">{error}</p>
          </div>
        </div>
      )}

      {/* Step 1: Patient Search / Lookup */}
      {step === "lookup" && (
        <div className="bg-[#111114] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              1. Enrollee Lookup & Coverage Verification
            </h2>
            <p className="text-xs text-white/60">
              Scan or enter the patient&apos;s 10-character Enrollee ID (e.g. <span className="font-mono text-amber-300">DWSA-884-921</span>) or registered phone number.
            </p>
          </div>

          <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="DWSA-884-921 or +2348012345678"
                className="w-full bg-white/[0.03] border border-white/10 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 rounded-2xl pl-11 pr-4 py-4 text-sm font-mono text-white placeholder:text-white/30 focus:outline-none min-h-tap transition-all shadow-inner"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white px-7 font-extrabold rounded-2xl min-h-tap transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 text-xs uppercase tracking-wider whitespace-nowrap"
            >
              {loading ? "Querying Registry..." : "Verify Patient"}
            </button>
          </form>

          {/* Quick Demo Button */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                setQuery("DWSA-884-921");
              }}
              className="text-xs text-amber-300 hover:underline font-mono inline-flex items-center gap-1"
            >
              <span>Paste Demo Enrollee ID:</span>
              <strong className="underline">DWSA-884-921</strong>
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Patient Eligibility Card & Standardized Bundle Selection */}
      {step === "select_tariff" && patient && (
        <div className="space-y-6">
          {/* Patient Card Verification Result */}
          <div className="bg-[#111114] border border-emerald-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
                  Verified Patient Record
                </span>
                <h3 className="text-xl font-black text-white">{patient.fullName}</h3>
                <p className="text-xs font-mono text-amber-300 font-bold mt-0.5">ENROLLEE ID: {patient.enrolleeCode}</p>
              </div>

              <div className="sm:text-right">
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold uppercase">
                  {patient.status}
                </span>
                <p className="text-xs text-white/60 mt-1 font-mono">
                  {patient.consecutiveWeeksPaid} Consecutive Weeks Paid
                </p>
              </div>
            </div>

            {/* Remaining Limits Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-white/[0.02] rounded-2xl p-4 border border-white/10">
                <span className="text-white/50 block font-medium">Remaining Annual Limit</span>
                <span className="text-lg font-black text-white mt-1 block">
                  {koboToNaira(patient.remainingCoverageKobo)}
                </span>
              </div>

              <div className="bg-white/[0.02] rounded-2xl p-4 border border-white/10">
                <span className="text-white/50 block font-medium">Care Tier Level</span>
                <span className="text-xs font-bold text-emerald-400 mt-1 block leading-tight">
                  {patient.eligibleCareLevel}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setStep("lookup");
                setPatient(null);
              }}
              className="text-xs text-white/50 hover:text-white underline pt-1"
            >
              ← Search Different Patient
            </button>
          </div>

          {/* Standardized Bundles Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                2. Select Standardized Treatment Tariff
              </h3>
              <span className="text-xs text-emerald-400 font-semibold">90% Instant NIP Payout</span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {tariffs.map((t) => {
                const isPharmacyEligible = !t.eligibleFacilityTypes || t.eligibleFacilityTypes.includes("pharmacy");
                return (
                  <div
                    key={t.id}
                    onClick={() => handleInitiateClaim(t)}
                    className="bg-[#111114] hover:bg-[#16161b] border border-white/10 hover:border-emerald-500/50 rounded-2xl p-5 cursor-pointer transition-all flex flex-col justify-between space-y-3 group shadow-md hover:-translate-y-0.5 min-h-tap"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2 gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-amber-300">
                            ICD-10: {t.icd10Code}
                          </span>
                          <span className="text-[10px] text-white/50 uppercase font-semibold">{t.category}</span>
                        </div>
                        {isPharmacyEligible ? (
                          <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                            Rx Pharmacy
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[9px] font-medium bg-white/5 text-white/50 border border-white/10 whitespace-nowrap">
                            Clinic Bundle
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                        {t.bundleName}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-white font-extrabold">{koboToNaira(t.fixedPriceKobo)}</span>
                        <span className="text-[10px] text-emerald-400 font-semibold block">
                          90% NIP Deposit: {koboToNaira(Math.round(t.fixedPriceKobo * 0.9))}
                        </span>
                      </div>

                      <span className="text-amber-300 font-bold text-[11px]">
                        10% Copay: {koboToNaira(Math.round(t.fixedPriceKobo * 0.1))}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Enter Patient OTP / Offline SmartCard Code */}
      {step === "verify_otp" && activeClaim && (
        <div className="bg-[#111114] border border-emerald-500/60 rounded-3xl p-6 sm:p-8 max-w-lg mx-auto shadow-2xl space-y-5">
          <div className="border-b border-white/10 pb-3">
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              3-Second Claim Pre-Authorization Complete
            </span>
            <h3 className="text-lg font-bold text-white mt-1">{activeClaim.tariffName}</h3>
            <p className="text-xs text-white/50">ICD-10: {activeClaim.icd10}</p>
          </div>

          <div className="bg-white/[0.02] rounded-2xl p-4 border border-white/10 space-y-2.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-white/60">Instant Payout to Provider (90%):</span>
              <span className="font-extrabold text-emerald-400 text-sm">
                {koboToNaira(activeClaim.walletPayoutKobo)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/60">Patient Co-Pay to Collect (10%):</span>
              <span className="font-extrabold text-amber-300 text-sm">
                {koboToNaira(activeClaim.patientCopayKobo)}
              </span>
            </div>
          </div>

          {/* Mode Switch: SMS 4-Digit vs Offline TOTP 6-Digit */}
          <div className="flex gap-2 p-1 rounded-2xl bg-white/[0.02] border border-white/10">
            <button
              type="button"
              onClick={() => setIsOfflineTotp(false)}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl min-h-tap transition-all ${
                !isOfflineTotp
                  ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                  : "text-white/60 hover:text-white"
              }`}
            >
              SMS 4-Digit OTP
            </button>
            <button
              type="button"
              onClick={() => setIsOfflineTotp(true)}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl min-h-tap transition-all ${
                isOfflineTotp
                  ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Offline TOTP (6-Digit)
            </button>
          </div>

          <div>
            <label className="text-[10px] text-white/60 uppercase font-bold tracking-wider block mb-1.5">
              {isOfflineTotp
                ? "Enter 6-Digit Code from Patient's Offline SmartCard / App"
                : "Enter 4-Digit Approval Code Sent to Patient via SMS"}
            </label>
            <input
              type="text"
              maxLength={isOfflineTotp ? 6 : 4}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
              placeholder={isOfflineTotp ? "123456" : "1234"}
              className="w-full bg-black border-2 border-white/20 focus:border-emerald-500 rounded-2xl px-4 py-4 text-3xl font-mono tracking-[0.4em] text-white text-center focus:outline-none min-h-tap transition-all"
            />
            {activeClaim.mockOtp && !isOfflineTotp && (
              <div className="mt-3 text-center">
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-mono font-bold bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                  <span>Patient Code: {activeClaim.mockOtp}</span>
                  <button
                    type="button"
                    onClick={() => setOtpInput(activeClaim.mockOtp)}
                    className="underline text-[11px] text-amber-300 ml-1 hover:text-white"
                  >
                    (Auto-fill)
                  </button>
                </span>
              </div>
            )}
          </div>

          <button
            onClick={handleAuthorizeClaim}
            disabled={loading || !otpInput}
            className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-40 text-white font-extrabold py-4 rounded-2xl min-h-tap transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm"
          >
            {loading ? "Triggering Instant NIP Bank Payout..." : "Authorize Claim & Deposit to Provider Bank"}
          </button>
        </div>
      )}

      {/* Step 4: Instant Settlement Receipt */}
      {step === "settled" && receipt && (
        <div className="bg-[#111114] border border-emerald-500/60 rounded-3xl p-6 sm:p-8 max-w-lg mx-auto shadow-2xl space-y-6 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
            <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
          </div>

          <div>
            <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-black uppercase tracking-widest mb-1.5 border border-emerald-500/30">
              NIP Settlement Confirmed ({receipt.settlementLatencySec}s)
            </span>
            <h2 className="text-2xl font-black text-white">Funds Deposited to Provider</h2>
            <p className="text-xs text-white/60 mt-1">{receipt.facilityName}</p>
          </div>

          <div className="bg-white/[0.02] rounded-2xl p-5 text-left space-y-3 border border-white/10 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-white/60">NIP Payout Reference:</span>
              <span className="font-mono text-white font-bold">{receipt.payoutReference}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/60">Amount Dispatched to Bank:</span>
              <span className="font-extrabold text-emerald-400 text-sm">{koboToNaira(receipt.walletPayoutKobo)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/60">Co-Pay Collected at Counter:</span>
              <span className="font-extrabold text-amber-300 text-sm">{koboToNaira(receipt.patientCopayKobo)}</span>
            </div>
            <div className="flex justify-between items-center border-t border-white/10 pt-2.5 text-[11px]">
              <span className="text-white/40">Ledger Transaction Group:</span>
              <span className="font-mono text-white/50">{receipt.doubleEntryTransactionId}</span>
            </div>
          </div>

          <button
            onClick={() => {
              setStep("lookup");
              setPatient(null);
              setQuery("");
            }}
            className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-extrabold py-4 rounded-2xl min-h-tap transition-all shadow-xl shadow-emerald-500/20 text-sm"
          >
            Process Next Patient Claim
          </button>
        </div>
      )}
    </div>
  );
}
