"use client";

import { useState } from "react";
import { koboToNaira } from "@/lib/utils/money";
import {
  Building2,
  KeyRound,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ChevronRight,
  AlertCircle,
  Receipt,
  Sparkles,
  ArrowRight,
  Check,
  Hash,
  MapPin,
  Stethoscope,
  Send,
} from "lucide-react";

export default function CheckinPage() {
  const [facilityCode, setFacilityCode] = useState("");
  const [provider, setProvider] = useState<any>(null);
  const [selectedTariff, setSelectedTariff] = useState<any>(null);
  const [tariffs, setTariffs] = useState<any[]>([]);
  const [step, setStep] = useState<"enter_code" | "review_bundle" | "otp_approve" | "receipt">("enter_code");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeClaim, setActiveClaim] = useState<any>(null);
  const [settledReceipt, setSettledReceipt] = useState<any>(null);
  const [manualOtp, setManualOtp] = useState("");

  const handleLookupProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facilityCode || facilityCode.length < 4) {
      setError("Please enter a valid 4-digit provider code (e.g. 1234 or 3456)");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const pRes = await fetch(`/api/providers?q=${facilityCode}`);
      const pJson = await pRes.json();

      if (!pJson.providers || pJson.providers.length === 0) {
        setError(`No clinic or pharmacy found with code "${facilityCode}". Try 1234 or 3456.`);
        setLoading(false);
        return;
      }

      const foundProvider = pJson.providers[0];
      setProvider(foundProvider);

      // Fetch tariff bundles
      const tRes = await fetch("/api/tariffs");
      const tJson = await tRes.json();
      setTariffs(tJson.tariffs || []);

      setStep("review_bundle");
    } catch (err) {
      setError("Failed to connect to provider registry.");
    } finally {
      setLoading(false);
    }
  };

  const handleInitiateClaim = async (tariff: any) => {
    setSelectedTariff(tariff);
    setLoading(true);
    setError("");

    try {
      // Use demo default policy
      const polRes = await fetch("/api/enrollees/current");
      const polJson = await polRes.json();
      const policyId = polJson.policy?.id || "p1111111-1111-1111-1111-111111111111";

      const res = await fetch("/api/claims/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          policyId,
          providerId: provider.id,
          tariffId: tariff.id,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Claim adjudication failed");
        setLoading(false);
        return;
      }

      setActiveClaim(json.claim);
      setManualOtp(json.claim.mockOtp || "");
      setStep("otp_approve");
    } catch (err) {
      setError("Network timeout initiating claim adjudication.");
    } finally {
      setLoading(false);
    }
  };

  const handleAuthorizeClaim = async () => {
    if (!manualOtp) {
      setError("Enter the 4-digit approval code");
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
          otpCode: manualOtp,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Settlement authorization failed");
        setLoading(false);
        return;
      }

      setSettledReceipt(json.receipt);
      setStep("receipt");
    } catch (err) {
      setError("Error authorizing payment with provider switch.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-8 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Point-of-Care Terminal Check-In
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight">Instant Care Claim & Check-In</h1>
        <p className="text-xs text-white/60 mt-0.5">
          Authenticate at accredited clinics & pharmacies for sub-3-second cashless healthcare.
        </p>
      </div>

      {/* Step Indicator Progress Bar */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { key: "enter_code", num: "1", label: "Facility Code" },
          { key: "review_bundle", num: "2", label: "Tariff Bundle" },
          { key: "otp_approve", num: "3", label: "Authorize" },
          { key: "receipt", num: "4", label: "Settlement" },
        ].map((item, idx) => {
          const stepOrder = ["enter_code", "review_bundle", "otp_approve", "receipt"];
          const currentIdx = stepOrder.indexOf(step);
          const isCompleted = currentIdx > idx;
          const isCurrent = step === item.key;

          return (
            <div
              key={item.key}
              className={`p-2.5 rounded-2xl border text-center transition-all ${
                isCurrent
                  ? "bg-emerald-500/15 border-emerald-500/50 text-white shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/30"
                  : isCompleted
                  ? "bg-white/[0.04] border-emerald-500/30 text-emerald-400"
                  : "bg-white/[0.02] border-white/5 text-white/40"
              }`}
            >
              <div className="flex items-center justify-center gap-1.5">
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                ) : (
                  <span className={`text-[11px] font-mono font-bold ${isCurrent ? "text-emerald-400" : "text-white/40"}`}>
                    0{item.num}
                  </span>
                )}
              </div>
              <p className={`text-[10px] font-medium truncate mt-0.5 ${isCurrent ? "text-white font-bold" : ""}`}>
                {item.label}
              </p>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-white text-xs">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{error}</span>
        </div>
      )}

      {/* Step 1: Enter 4-Digit Provider Code */}
      {step === "enter_code" && (
        <form onSubmit={handleLookupProvider} className="space-y-4">
          <div className="bg-[#111114] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-2">
                <Building2 className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-white">Enter Provider Terminal Code</h2>
              <p className="text-xs text-white/60 max-w-sm mx-auto">
                Look for the 4-digit numeric code on the clinic desk or pharmacy reception counter.
              </p>
            </div>

            <div className="max-w-xs mx-auto">
              <input
                type="text"
                pattern="[0-9]*"
                maxLength={4}
                value={facilityCode}
                onChange={(e) => setFacilityCode(e.target.value.replace(/\D/g, ""))}
                placeholder="• • • •"
                className="w-full bg-white/[0.03] border border-white/15 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 rounded-2xl px-4 py-4 text-3xl font-mono tracking-[0.5em] text-white placeholder:text-white/20 focus:outline-none min-h-tap text-center transition-all shadow-inner"
              />
            </div>

            {/* Quick Demo Shortcuts */}
            <div className="pt-2 text-center">
              <p className="text-[11px] text-white/40 mb-2 font-medium">Quick Test with Demo Providers:</p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setFacilityCode("1234")}
                  className="px-3.5 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-amber-500/40 text-xs text-amber-300 font-semibold transition-all min-h-tap"
                >
                  Code 1234 (Covenant Rx)
                </button>
                <button
                  type="button"
                  onClick={() => setFacilityCode("3456")}
                  className="px-3.5 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-emerald-500/40 text-xs text-emerald-300 font-semibold transition-all min-h-tap"
                >
                  Code 3456 (Benue Clinic)
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || facilityCode.length < 4}
            className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-40 text-white font-extrabold py-4 rounded-2xl min-h-tap transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm"
          >
            {loading ? "Verifying Provider Registry..." : "Check In & View Standardized Tariffs"}
          </button>
        </form>
      )}

      {/* Step 2: Select Standardized Treatment Tariff Bundle */}
      {step === "review_bundle" && provider && (
        <div className="space-y-4">
          {/* Facility Card */}
          <div className="bg-[#111114] border border-white/10 rounded-2xl p-4 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
                    Accredited Facility
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/5 border border-white/10 text-white/60">
                    CODE: {provider.facilityCode}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white">{provider.facilityName}</h3>
                <p className="text-xs text-white/50">{provider.address}, {provider.state}</p>
              </div>
            </div>
            <button
              onClick={() => setStep("enter_code")}
              className="text-xs text-amber-300 hover:underline font-semibold px-2 py-1"
            >
              Change
            </button>
          </div>

          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold text-white/60 uppercase tracking-wider">
              Select Standardized Treatment Bundle
            </h2>
            <span className="text-[11px] text-emerald-400 font-semibold">90% Wallet • 10% Patient Co-Pay</span>
          </div>

          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {tariffs.map((t) => (
              <button
                key={t.id}
                onClick={() => handleInitiateClaim(t)}
                disabled={loading}
                className="w-full text-left bg-[#111114] hover:bg-[#16161b] border border-white/10 hover:border-emerald-500/50 rounded-2xl p-4 transition-all flex items-center justify-between group shadow-md hover:-translate-y-0.5"
              >
                <div className="flex-1 min-w-0 pr-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-amber-300">
                      ICD-10: {t.icd10Code}
                    </span>
                    <span className="text-[10px] text-white/50 uppercase font-semibold">{t.category}</span>
                  </div>
                  <p className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors truncate">
                    {t.bundleName}
                  </p>
                  <div className="flex items-center gap-3 mt-1.5 text-xs">
                    <span className="text-white/60 font-medium">
                      Total: <span className="text-white font-bold">{koboToNaira(t.fixedPriceKobo)}</span>
                    </span>
                    <span className="text-emerald-400 font-bold">
                      Wallet: {koboToNaira(Math.round(t.fixedPriceKobo * 0.9))}
                    </span>
                    <span className="text-amber-300 font-semibold">
                      Copay: {koboToNaira(Math.round(t.fixedPriceKobo * 0.1))}
                    </span>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/5 group-hover:bg-emerald-500/20 text-white/40 group-hover:text-emerald-400 flex items-center justify-center transition-colors shrink-0">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Approve & Settle via Live OTP */}
      {step === "otp_approve" && activeClaim && (
        <div className="space-y-5">
          <div className="bg-[#111114] border border-emerald-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                Claim Pre-Authorized by TPA
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                ICD-10: {activeClaim.icd10}
              </span>
            </div>

            <div>
              <p className="text-[10px] text-white/50 uppercase tracking-wider font-bold">Prescribed Treatment</p>
              <p className="text-lg font-black text-white mt-0.5">{activeClaim.tariffName}</p>
              <p className="text-xs text-white/60 mt-0.5">{activeClaim.providerName}</p>
            </div>

            {/* Financial Split Breakdown */}
            <div className="bg-white/[0.02] rounded-2xl p-4 border border-white/10 space-y-2.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-white/60">Instant MedWallet Payout (90%):</span>
                <span className="font-extrabold text-emerald-400 text-sm">{koboToNaira(activeClaim.walletPayoutKobo)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/60">Patient Co-Pay at Counter (10%):</span>
                <span className="font-extrabold text-amber-300 text-sm">{koboToNaira(activeClaim.patientCopayKobo)}</span>
              </div>
            </div>

            {/* OTP Code Display Box */}
            <div className="text-center pt-2">
              <p className="text-xs text-white/60 mb-2 uppercase tracking-wider font-semibold">
                Your 4-Digit Point-of-Care Approval Code
              </p>
              <div className="inline-block px-8 py-3 rounded-2xl bg-black border-2 border-amber-500/50 text-4xl font-mono font-black tracking-[0.3em] text-amber-300 shadow-inner">
                {manualOtp}
              </div>
              <p className="text-[11px] text-white/40 mt-2.5">
                Show this code or read it out to the pharmacist / clinic attendant to trigger instant payout.
              </p>
            </div>
          </div>

          <button
            onClick={handleAuthorizeClaim}
            disabled={loading}
            className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-extrabold py-4 rounded-2xl min-h-tap transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm"
          >
            {loading ? "Settling with NIP Switch..." : "Authorize Claim & Deposit to Provider"}
          </button>
        </div>
      )}

      {/* Step 4: Green "Settled in 2.1s" Instant Receipt */}
      {step === "receipt" && settledReceipt && (
        <div className="bg-[#111114] border border-emerald-500/60 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
            <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
          </div>

          <div>
            <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-black uppercase tracking-widest mb-2 border border-emerald-500/30">
              PAID — Settled in {settledReceipt.settlementLatencySec}s via NIP
            </span>
            <h2 className="text-2xl font-black text-white">Instant Healthcare Claim Settled</h2>
            <p className="text-xs text-white/60 mt-1">{settledReceipt.facilityName}</p>
          </div>

          <div className="bg-white/[0.02] rounded-2xl p-5 text-left space-y-3 border border-white/10 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-white/60">NIP Payout Reference:</span>
              <span className="font-mono text-white font-bold">{settledReceipt.payoutReference}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/60">Wallet Paid to Provider:</span>
              <span className="font-extrabold text-emerald-400 text-sm">{koboToNaira(settledReceipt.walletPayoutKobo)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/60">Patient Co-Pay (Due at Desk):</span>
              <span className="font-extrabold text-amber-300 text-sm">{koboToNaira(settledReceipt.patientCopayKobo)}</span>
            </div>
            <div className="flex justify-between items-center border-t border-white/10 pt-2.5">
              <span className="text-white/40">Double-Entry Audit Group:</span>
              <span className="font-mono text-[11px] text-white/50">{settledReceipt.doubleEntryTransactionId}</span>
            </div>
          </div>

          <button
            onClick={() => {
              setStep("enter_code");
              setFacilityCode("");
            }}
            className="w-full bg-white/[0.04] hover:bg-white/[0.08] text-white font-bold py-4 rounded-2xl min-h-tap transition-all border border-white/10 text-sm"
          >
            Check-In Completed
          </button>
        </div>
      )}
    </div>
  );
}
