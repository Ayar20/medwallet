"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Building2,
  ArrowRight,
  Phone,
  Fingerprint,
  Sparkles,
  Check,
} from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("+23480");
  const [nin, setNin] = useState("");
  const [ninStatus, setNinStatus] = useState<"idle" | "verifying" | "valid" | "invalid">("idle");
  const [planTier, setPlanTier] = useState<"solo_500" | "family_1500" | "diaspora_usd">("solo_500");
  const [acceptBetaTos, setAcceptBetaTos] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resultData, setResultData] = useState<any>(null);

  const handleVerifyNin = async (val: string) => {
    setNin(val);
    if (val.length === 11) {
      setNinStatus("verifying");
      // Simulated NIMC adapter verification
      setTimeout(() => {
        if (/^\d{11}$/.test(val)) {
          setNinStatus("valid");
        } else {
          setNinStatus("invalid");
        }
      }, 600);
    } else {
      setNinStatus("idle");
    }
  };

  const handleCompleteOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || phone.length < 11 || nin.length !== 11) {
      setError("Please complete all fields with a valid 11-digit NIN.");
      return;
    }

    if (!acceptBetaTos) {
      setError("Please accept the Closed-Beta Terms of Service to continue.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          nin,
          planTier,
          acceptBetaTos,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Onboarding failed");
        setLoading(false);
        return;
      }

      setResultData(json.enrollee);
      setStep(3); // Success & NUBAN reveal
    } catch (err) {
      setError("Network error submitting onboarding details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md md:max-w-2xl mx-auto py-8 px-4 space-y-6">
      {/* Brand Header */}
      <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-lg bg-black-card border border-black-border flex items-center justify-center p-2 shadow-sm">
          <Image
            src="/logo.png"
            alt="MedWallet Logo"
            width={36}
            height={36}
            className="w-full h-full object-contain"
          />
        </div>
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">MedWallet Enrollment</h1>
          <p className="text-sm text-white-muted mt-1">Instant Micro-Health Wallet Registration (Nigeria)</p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-white flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{error}</span>
        </div>
      )}

      {/* Step 1 & 2: Identification & Plan Selection */}
      {step !== 3 && (
        <form onSubmit={handleCompleteOnboarding} className="space-y-5">
          <div className="bg-black-card border border-black-border rounded-xl p-5 sm:p-6 space-y-4 shadow-sm">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              Enrollee Identity & NIMC NIN Verification
            </h2>

            <div>
              <label className="text-[10px] text-white/60 uppercase font-bold tracking-wider block mb-1">
                Full Legal Name (as registered with NIMC)
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Adaeze Okonkwo"
                className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-4 py-3.5 text-sm text-white focus:outline-none focus:border-emerald-500 min-h-tap"
              />
            </div>

            <div>
              <label className="text-[10px] text-white/60 uppercase font-bold tracking-wider block mb-1">
                Nigerian Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+2348012345678"
                className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-4 py-3.5 text-sm font-mono text-white focus:outline-none focus:border-emerald-500 min-h-tap"
              />
            </div>

            {/* NIN Verification Input */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] text-white/60 uppercase font-bold tracking-wider">
                  11-Digit National ID Number (NIN)
                </label>
                {ninStatus === "verifying" && (
                  <span className="text-[11px] text-amber-300 animate-pulse font-mono font-semibold">
                    Verifying with NIMC...
                  </span>
                )}
                {ninStatus === "valid" && (
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Validated
                  </span>
                )}
                {ninStatus === "invalid" && (
                  <span className="text-xs font-bold text-amber-300">11 Digits Required</span>
                )}
              </div>

              <input
                type="text"
                maxLength={11}
                required
                value={nin}
                onChange={(e) => handleVerifyNin(e.target.value.replace(/\D/g, ""))}
                placeholder="11 numeric digits"
                className={`w-full bg-white/[0.03] border rounded-2xl px-4 py-3.5 text-sm font-mono tracking-widest text-white focus:outline-none min-h-tap ${
                  ninStatus === "valid"
                    ? "border-emerald-500"
                    : ninStatus === "invalid"
                    ? "border-amber-500"
                    : "border-white/10"
                }`}
              />
            </div>
          </div>

          {/* Plan Selector */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider px-1">
              Select Care Plan Tier
            </h3>

            <div className="grid md:grid-cols-3 gap-3">
              {[
                {
                  id: "solo_500",
                  title: "Solo Care",
                  price: "₦500 / week",
                  limit: "₦150k Limit",
                  desc: "Individual pharmacy, malaria RDT & primary GP consultation.",
                },
                {
                  id: "family_1500",
                  title: "Family Shield",
                  price: "₦1,500 / week",
                  limit: "₦450k Limit",
                  desc: "Covers you, spouse, plus 2 children with pediatric bundle.",
                },
                {
                  id: "diaspora_usd",
                  title: "Diaspora Sponsor",
                  price: "$10 / month",
                  limit: "₦600k Limit",
                  desc: "Funded by diaspora relatives abroad with instant NIP provider payout.",
                },
              ].map((tier) => (
                <div
                  key={tier.id}
                  onClick={() => setPlanTier(tier.id as any)}
                  className={`p-4 rounded-2xl border cursor-pointer min-h-tap transition-all flex flex-col justify-between ${
                    planTier === tier.id
                      ? "bg-emerald-950/20 border-emerald-500 text-white shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/30"
                      : "bg-[#111114] border-white/10 text-white/70 hover:border-white/20"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-extrabold text-white">{tier.title}</span>
                      <span className="text-[10px] font-mono font-bold text-amber-300 px-1.5 py-0.5 rounded bg-white/5 border border-white/10">
                        {tier.limit}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-emerald-400">{tier.price}</p>
                    <p className="text-[11px] text-white/50 mt-2 leading-relaxed">{tier.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Beta Terms of Service Consent Gate */}
          <div className="bg-[#111114] border border-amber-500/30 rounded-3xl p-5 shadow-lg space-y-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptBetaTos}
                onChange={(e) => setAcceptBetaTos(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-amber-500 text-emerald-500 focus:ring-emerald-500 bg-black accent-emerald-500 shrink-0"
              />
              <span className="text-xs text-white/80 leading-relaxed">
                I understand and agree to the{" "}
                <span className="font-bold text-amber-300">Closed-Beta Pilot Terms of Service (v1.0)</span>.
                MedWallet currently operates strictly as an individual{" "}
                <strong className="text-emerald-400">non-pooled prepaid health voucher</strong>. All unspent
                funds remain 100% mine and can be refunded to my verified bank account within 3 business days
                pursuant to Clause 5.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || ninStatus !== "valid" || !acceptBetaTos}
            className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-40 text-white font-extrabold py-4 rounded-2xl min-h-tap transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm"
          >
            {loading ? "Activating Policy & Generating NUBAN..." : "Activate Policy Instantly"}
          </button>
        </form>
      )}

      {/* Step 3: Registration Success + Virtual NUBAN Issued */}
      {step === 3 && resultData && (
        <div className="bg-[#111114] border border-emerald-500/60 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
            <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
          </div>

          <div>
            <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-black uppercase tracking-widest mb-1.5 border border-emerald-500/30">
              Policy Activated
            </span>
            <h2 className="text-2xl font-black text-white">{resultData.fullName}</h2>
            <p className="text-sm font-mono text-amber-300 font-bold mt-1">
              ENROLLEE ID: {resultData.enrolleeCode}
            </p>
          </div>

          {/* Generated Dedicated Virtual NUBAN */}
          <div className="bg-white/[0.02] rounded-2xl p-5 text-left border border-white/10 space-y-1">
            <span className="text-[10px] text-white/50 uppercase font-bold tracking-wider">
              Dedicated Auto-Debit Collection NUBAN
            </span>
            <p className="text-2xl font-mono font-bold text-white tracking-widest">
              {resultData.virtualNuban}
            </p>
            <p className="text-xs text-emerald-400">{resultData.virtualBankName}</p>
          </div>

          <p className="text-xs text-white/60 leading-relaxed">
            Your offline TOTP SmartCard is ready. You can now visit any accredited clinic or pharmacy immediately.
          </p>

          <button
            onClick={() => router.push("/dashboard")}
            className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-extrabold py-4 rounded-2xl min-h-tap transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm"
          >
            <span>Open Health Dashboard</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      )}
    </div>
  );
}
