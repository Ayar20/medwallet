"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { koboToNaira } from "@/lib/utils/money";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  ShieldCheck,
  CreditCard,
  Building,
  Heart,
  CheckCircle2,
  Globe,
  Lock,
  Sparkles,
  ArrowRight,
  Shield,
} from "lucide-react";

export default function SponsorPage() {
  const params = useParams();
  const enrolleeCode = (params?.enrollee_code as string) || "DWSA-884-921";

  const [selectedPlan, setSelectedPlan] = useState<"usd_10" | "ngn_2000" | "ngn_5000">("usd_10");
  const [sponsorName, setSponsorName] = useState("");
  const [sponsorEmail, setSponsorEmail] = useState("");
  const [paid, setPaid] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setPaid(true);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#070709] text-white flex flex-col justify-center py-12 px-4 relative overflow-hidden">
      <div className="absolute right-4 top-4 z-20">
        <ThemeToggle compact />
      </div>
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-[350px] h-[250px] bg-amber-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-md mx-auto w-full space-y-6 relative z-10">
        {/* Header Branding */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-[#111114] border border-white/10 flex items-center justify-center p-2.5 mx-auto shadow-2xl">
            <Image
              src="/logo.png"
              alt="MedWallet Logo"
              width={48}
              height={48}
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-1">
              <Globe className="w-3.5 h-3.5" />
              <span>International Family Health Sponsorship</span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">Sponsor Healthcare Coverage</h1>
            <p className="text-xs text-white/60 mt-1">
              Directly fund medical wallet for Enrollee{" "}
              <span className="font-mono font-bold text-amber-300">{enrolleeCode}</span>
            </p>
          </div>
        </div>

        {!paid ? (
          <form onSubmit={handlePay} className="bg-[#111114] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-white/60 uppercase tracking-wider block">
                Select Sponsorship Tier
              </label>

              {[
                {
                  id: "usd_10",
                  badge: "Popular (Diaspora)",
                  label: "$10 / month (Diaspora Direct)",
                  desc: "Covers 1 parent with full primary clinic & chronic prescription meds",
                },
                {
                  id: "ngn_2000",
                  badge: "Solo Shield",
                  label: "₦2,000 / month",
                  desc: "4 consecutive weeks of Solo Care protection with 100% copay discount",
                },
                {
                  id: "ngn_5000",
                  badge: "Full Family",
                  label: "₦5,000 / month",
                  desc: "Full Family Shield with maternity, lab diagnostics & pediatric coverage",
                },
              ].map((tier) => (
                <div
                  key={tier.id}
                  onClick={() => setSelectedPlan(tier.id as any)}
                  className={`p-4 rounded-2xl border cursor-pointer min-h-tap transition-all ${
                    selectedPlan === tier.id
                      ? "bg-emerald-950/20 border-emerald-500 text-white shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/30"
                      : "bg-white/[0.02] border-white/5 text-white/70 hover:border-white/15"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-white">{tier.label}</p>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/5 text-amber-300 border border-white/10">
                      {tier.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/50 mt-1">{tier.desc}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3.5 pt-3 border-t border-white/10">
              <div>
                <label className="text-[10px] text-white/60 uppercase font-bold tracking-wider block mb-1">
                  Your Name (Sponsor)
                </label>
                <input
                  type="text"
                  required
                  value={sponsorName}
                  onChange={(e) => setSponsorName(e.target.value)}
                  placeholder="e.g. Tunde Okonkwo"
                  className="w-full bg-white/[0.03] border border-white/10 focus:border-emerald-500 rounded-xl px-4 py-3 text-xs text-white outline-none min-h-tap"
                />
              </div>

              <div>
                <label className="text-[10px] text-white/60 uppercase font-bold tracking-wider block mb-1">
                  Email Address (For Instant Tax & Payment Receipt)
                </label>
                <input
                  type="email"
                  required
                  value={sponsorEmail}
                  onChange={(e) => setSponsorEmail(e.target.value)}
                  placeholder="tunde@gmail.com"
                  className="w-full bg-white/[0.03] border border-white/10 focus:border-emerald-500 rounded-xl px-4 py-3 text-xs text-white outline-none min-h-tap"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-40 text-white font-extrabold py-4 rounded-2xl min-h-tap transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
            >
              <CreditCard className="w-4 h-4" />
              <span>{loading ? "Processing Secure Payment..." : "Complete Sponsorship via Card / Paystack"}</span>
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-white/40 pt-1">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>256-Bit SSL • Card, Apple Pay & Bank Transfer Supported</span>
            </div>
          </form>
        ) : (
          <div className="bg-[#111114] border border-emerald-500/60 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
              <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
            </div>

            <div>
              <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-black uppercase tracking-widest mb-1.5 border border-emerald-500/30">
                Sponsorship Confirmed
              </span>
              <h2 className="text-2xl font-black text-white">Thank You, {sponsorName}!</h2>
              <p className="text-xs text-white/60 mt-1 max-w-sm mx-auto">
                Funds have been directly credited to Enrollee <span className="font-mono text-amber-300 font-bold">{enrolleeCode}</span>&apos;s healthcare wallet. A confirmation receipt has been sent to {sponsorEmail}.
              </p>
            </div>

            <div className="bg-white/[0.02] rounded-2xl p-4 text-left border border-white/10 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-white/60">Beneficiary:</span>
                <span className="text-white font-bold">Adaeze Okonkwo ({enrolleeCode})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Tier Sponsored:</span>
                <span className="text-emerald-400 font-bold">Active Perpetual Coverage</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
