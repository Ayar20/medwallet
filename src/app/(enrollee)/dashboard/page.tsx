"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SmartCard } from "@/components/SmartCard";
import { koboToNaira } from "@/lib/utils/money";
import { offlineDb } from "@/lib/offline/db";
import {
  Building2,
  Search,
  PhoneCall,
  Users,
  CheckCircle2,
  Calendar,
  ArrowUpRight,
  MessageCircle,
  Shield,
  Sparkles,
  Zap,
  TrendingUp,
} from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState<{
    user?: any;
    policy?: any;
    recentClaims?: any[];
  }>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/enrollees/current");
        if (res.ok) {
          const json = await res.json();
          setData(json);

          // Sync to Dexie offline storage for airplane mode resiliency
          if (json.policy && json.user) {
            await offlineDb.policies.put({
              id: json.policy.id,
              enrolleeCode: json.policy.enrolleeCode,
              planTier: json.policy.planTier,
              status: json.policy.status,
              consecutiveWeeksPaid: json.policy.consecutiveWeeksPaid,
              annualCoverageLimitKobo: json.policy.annualCoverageLimitKobo,
              usedCoverageKobo: json.policy.usedCoverageKobo,
              virtualNuban: json.policy.virtualNuban,
              virtualBankName: json.policy.virtualBankName,
              nextDebitDate: json.policy.nextDebitDate,
              totpSecret: json.user.totpSecret,
              fullName: json.user.fullName,
              phone: json.user.phone,
            });
          }
        } else {
          // Fallback to offline Dexie
          const localPolicy = await offlineDb.policies.toCollection().first();
          if (localPolicy) {
            setData({
              policy: localPolicy,
              user: {
                fullName: localPolicy.fullName,
                phone: localPolicy.phone,
                totpSecret: localPolicy.totpSecret,
              },
            });
          }
        }
      } catch (err) {
        // Network offline error -> read from Dexie
        const localPolicy = await offlineDb.policies.toCollection().first();
        if (localPolicy) {
          setData({
            policy: localPolicy,
            user: {
              fullName: localPolicy.fullName,
              phone: localPolicy.phone,
              totpSecret: localPolicy.totpSecret,
            },
          });
        }
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const user = data.user || {
    fullName: "Adaeze Okonkwo",
    phone: "+2348012345678",
    totpSecret: "JBSWY3DPEHPK3PXP",
  };

  const policy = data.policy || {
    enrolleeCode: "DWSA-884-921",
    planTier: "solo_500",
    consecutiveWeeksPaid: 6,
    annualCoverageLimitKobo: 15000000,
    usedCoverageKobo: 4750000,
  };

  const remainingLimitKobo = Math.max(
    0,
    policy.annualCoverageLimitKobo - (policy.usedCoverageKobo || 0)
  );

  const percentageUsed = Math.min(
    100,
    ((policy.usedCoverageKobo || 0) / policy.annualCoverageLimitKobo) * 100
  );

  const supportNumber = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP_NUMBER || "234800002273";

  return (
    <div className="space-y-6 pb-8">
      {/* Desktop & Mobile Responsive Grid Layout */}
      <div className="md:grid md:grid-cols-12 md:gap-6 space-y-6 md:space-y-0 items-start">
        {/* Left column: SmartCard + Coverage */}
        <div className="md:col-span-5 lg:col-span-5 space-y-6">
          {/* 1. HMO SmartCard (Centerpiece) */}
          <SmartCard
            fullName={user.fullName}
            enrolleeCode={policy.enrolleeCode}
            planTier={policy.planTier}
            consecutiveWeeks={policy.consecutiveWeeksPaid || 6}
            totpSecret={user.totpSecret}
          />

          {/* 2. Available Coverage & Auto-Debit Status */}
          <div className="relative overflow-hidden rounded-3xl bg-black-card/90 backdrop-blur-xl border border-white/10 p-6 shadow-[0_20px_40px_rgba(0,0,0,0.6)] space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-white-muted uppercase tracking-wider">
                Available Annual Coverage
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green/15 border border-green/40 text-[11px] font-bold text-green-light">
                <span className="w-1.5 h-1.5 rounded-full bg-green animate-ping" />
                100% Active Coverage
              </span>
            </div>

            {/* Coverage Figures */}
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                  {koboToNaira(remainingLimitKobo)}
                </span>
              </div>
              <p className="text-xs text-white-muted mt-1">
                Allocated from{" "}
                <span className="text-white font-bold">
                  {koboToNaira(policy.annualCoverageLimitKobo)}
                </span>{" "}
                maximum pool
              </p>
            </div>

            {/* Glowing Dual-Tone Progress bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] text-white-muted font-mono font-bold">
                <span>Used: {koboToNaira(policy.usedCoverageKobo || 0)}</span>
                <span>{percentageUsed.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-black-elevated h-2.5 rounded-full overflow-hidden border border-white/5 p-0.5">
                <div
                  className="bg-gradient-to-r from-green to-emerald-400 h-full rounded-full transition-all duration-700 shadow-[0_0_12px_rgba(16,185,129,0.5)]"
                  style={{ width: `${Math.max(5, percentageUsed)}%` }}
                />
              </div>
            </div>

            {/* Auto Debit Status Pill */}
            <div className="flex items-center justify-between bg-black-elevated/80 rounded-2xl p-4 border border-white/5 text-xs shadow-inner">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-bronze/15 border border-bronze/30 flex items-center justify-center text-bronze-light shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-white font-bold">Weekly ₦500 Contribution</p>
                  <p className="text-[11px] text-white-muted">Next cycle: Friday at 06:00 AM</p>
                </div>
              </div>
              <Link
                href="/wallet"
                className="text-bronze-light hover:text-white font-bold text-xs flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-bronze/10 border border-bronze/20 hover:border-bronze/40 transition-all shrink-0"
              >
                <span>Manage</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right column: Quick Actions + Claims + Support */}
        <div className="md:col-span-7 lg:col-span-7 space-y-6">
          {/* 3. Four Quick-Action Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link
              href="/checkin"
              className="flex flex-col justify-between p-4 rounded-2xl bg-black-card/90 backdrop-blur-xl border border-green/30 hover:border-green min-h-[110px] transition-all duration-300 group shadow-md hover:-translate-y-0.5"
            >
              <div className="w-10 h-10 rounded-xl bg-green/15 text-green-light border border-green/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-black text-white group-hover:text-green-light transition-colors">
                  Point-of-Care
                </p>
                <p className="text-[11px] text-white-muted">Check-in at clinic/Rx</p>
              </div>
            </Link>

            <Link
              href="/providers"
              className="flex flex-col justify-between p-4 rounded-2xl bg-black-card/90 backdrop-blur-xl border border-white/10 hover:border-white/30 min-h-[110px] transition-all duration-300 group shadow-md hover:-translate-y-0.5"
            >
              <div className="w-10 h-10 rounded-xl bg-black-elevated text-bronze-light border border-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Search className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-black text-white group-hover:text-bronze-light transition-colors">
                  Care Near Me
                </p>
                <p className="text-[11px] text-white-muted">Hospitals & Pharmacies</p>
              </div>
            </Link>

            <a
              href="tel:+234800002273"
              className="flex flex-col justify-between p-4 rounded-2xl bg-black-card/90 backdrop-blur-xl border border-white/10 hover:border-white/30 min-h-[110px] transition-all duration-300 group shadow-md hover:-translate-y-0.5"
            >
              <div className="w-10 h-10 rounded-xl bg-black-elevated text-green-light border border-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-black text-white group-hover:text-green-light transition-colors">
                  Tele-Triage
                </p>
                <p className="text-[11px] text-white-muted">24/7 Toll-Free Line</p>
              </div>
            </a>

            <Link
              href="/family"
              className="flex flex-col justify-between p-4 rounded-2xl bg-black-card/90 backdrop-blur-xl border border-bronze/30 hover:border-bronze min-h-[110px] transition-all duration-300 group shadow-md hover:-translate-y-0.5"
            >
              <div className="w-10 h-10 rounded-xl bg-bronze/15 text-bronze-light border border-bronze/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-black text-white group-hover:text-bronze-light transition-colors">
                  Sponsor Family
                </p>
                <p className="text-[11px] text-white-muted">Diaspora & Parents</p>
              </div>
            </Link>
          </div>

          {/* 4. Recent Settled Visits Feed */}
          <div className="bg-black-card/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Recent Healthcare Visits
                </h3>
                <p className="text-xs text-white-muted mt-0.5">
                  Automated 90% wallet payout with instant provider settlement
                </p>
              </div>
              <span className="text-[11px] text-bronze-light font-mono font-bold px-2.5 py-1 rounded-full bg-bronze/10 border border-bronze/30">
                10% Copay Rule
              </span>
            </div>

            <div className="space-y-3">
              {(data.recentClaims || [
                {
                  id: "c1",
                  facilityName: "Covenant Pharmacy & Wellness",
                  bundleName: "Uncomplicated Malaria RDT + ACT Drugs",
                  walletPayoutKobo: 315000,
                  patientCopayKobo: 35000,
                  createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                },
                {
                  id: "c2",
                  facilityName: "Benue State Primary Clinic",
                  bundleName: "Upper Respiratory Tract Infection Bundle",
                  walletPayoutKobo: 225000,
                  patientCopayKobo: 25000,
                  createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
                },
              ]).map((item: any) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 rounded-2xl bg-black-elevated/60 border border-white/5 hover:border-white/15 transition-all"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-green/15 border border-green/30 flex items-center justify-center text-green-light shrink-0 mt-0.5">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white leading-snug">{item.facilityName}</p>
                      <p className="text-[11px] text-white-muted mt-0.5">{item.bundleName}</p>
                      <span className="inline-block text-[10px] text-bronze-light font-bold mt-1 bg-bronze/10 px-2 py-0.5 rounded border border-bronze/20 font-mono">
                        Patient Copay: {koboToNaira(item.patientCopayKobo)}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-mono font-black text-green-light block">
                      -{koboToNaira(item.walletPayoutKobo)}
                    </span>
                    <span className="text-[10px] text-white-muted uppercase font-bold tracking-wider">
                      Settled via NIP
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Customer Support WhatsApp Card */}
          <div className="bg-gradient-to-r from-[#0d1612] via-black-card to-[#0d1612] border border-green/30 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#25D366]/20 border border-[#25D366]/40 text-[#25D366] flex items-center justify-center shrink-0 shadow-lg shadow-[#25D366]/10">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-black text-white">Need Live HMO Assistance?</p>
                <p className="text-[11px] text-white-muted mt-0.5">
                  24/7 dedicated pilot desk for claims, approvals & pharmacy inquiries
                </p>
              </div>
            </div>

            <a
              href={`https://wa.me/${supportNumber}?text=${encodeURIComponent(
                "Hello MedWallet Support, I need assistance with my beta health wallet."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] hover:bg-[#20ba59] text-black font-black text-xs px-5 py-3 rounded-xl min-h-tap inline-flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#25D366]/20 shrink-0"
            >
              <span>Chat on WhatsApp</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}