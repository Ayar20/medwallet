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
  Calendar,
  ArrowUpRight,
  MessageCircle,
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
      <header className="flex flex-col gap-1 border-b border-black-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">My health record</h1>
          <p className="mt-1 text-sm text-white-muted">Coverage, wallet activity, and care access</p>
        </div>
        <p className="font-mono text-xs font-semibold tabular-nums text-green">{policy.enrolleeCode}</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(19rem,0.82fr)_minmax(0,1.18fr)]">
        <div className="space-y-5">
          <SmartCard
            fullName={user.fullName}
            enrolleeCode={policy.enrolleeCode}
            planTier={policy.planTier}
            consecutiveWeeks={policy.consecutiveWeeksPaid || 6}
            totpSecret={user.totpSecret}
          />

          <section aria-labelledby="coverage-heading" className="overflow-hidden rounded-xl border border-black-border bg-black-card">
            <div className="flex items-center justify-between gap-3 border-b border-black-border px-5 py-3">
              <h2 id="coverage-heading" className="text-sm font-bold text-white">Available annual coverage</h2>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-green/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-green">
                <span className="h-1.5 w-1.5 rounded-full bg-green" />
                Active
              </span>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <p className="text-3xl font-bold tracking-tight tabular-nums text-white">{koboToNaira(remainingLimitKobo)}</p>
                <p className="mt-1 text-xs text-white-muted">
                  Allocated from <span className="font-semibold text-white">{koboToNaira(policy.annualCoverageLimitKobo)}</span> maximum pool
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between gap-3 text-xs text-white-muted">
                  <span>Used: {koboToNaira(policy.usedCoverageKobo || 0)}</span>
                  <span className="font-mono tabular-nums">{percentageUsed.toFixed(1)}%</span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-black-elevated"
                  role="progressbar"
                  aria-label="Annual coverage used"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(percentageUsed)}
                >
                  <div className="h-full rounded-full bg-green transition-[width] duration-500" style={{ width: `${percentageUsed}%` }} />
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-black-border pt-4">
                <div className="flex items-start gap-2.5">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-green" />
                  <div>
                    <p className="text-sm font-semibold text-white">Weekly ₦500 contribution</p>
                    <p className="mt-0.5 text-xs text-white-muted">Next cycle: Friday at 06:00 AM</p>
                  </div>
                </div>
                <Link href="/wallet" className="shrink-0 text-xs font-bold text-green hover:underline">
                  Manage <ArrowUpRight className="inline h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section aria-labelledby="care-actions-heading" className="overflow-hidden rounded-xl border border-black-border bg-black-card">
            <div className="border-b border-black-border px-5 py-3">
              <h2 id="care-actions-heading" className="text-sm font-bold text-white">Care and support</h2>
            </div>
            <nav aria-label="Care actions" className="divide-y divide-black-border">
              <Link href="/checkin" className="group flex min-h-tap items-center justify-between gap-3 px-5 py-3 hover:bg-black-elevated">
                <span>
                  <span className="block text-sm font-semibold text-white">Point-of-care check-in</span>
                  <span className="mt-0.5 block text-xs text-white-muted">Check in at a clinic or pharmacy</span>
                </span>
                <Building2 className="h-4 w-4 shrink-0 text-green group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link href="/providers" className="group flex min-h-tap items-center justify-between gap-3 px-5 py-3 hover:bg-black-elevated">
                <span>
                  <span className="block text-sm font-semibold text-white">Find accredited care</span>
                  <span className="mt-0.5 block text-xs text-white-muted">Hospitals and pharmacies</span>
                </span>
                <Search className="h-4 w-4 shrink-0 text-green group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <a href="tel:+234800002273" className="group flex min-h-tap items-center justify-between gap-3 px-5 py-3 hover:bg-black-elevated">
                <span>
                  <span className="block text-sm font-semibold text-white">Tele-triage</span>
                  <span className="mt-0.5 block text-xs text-white-muted">24/7 toll-free line</span>
                </span>
                <PhoneCall className="h-4 w-4 shrink-0 text-green group-hover:translate-x-0.5 transition-transform" />
              </a>
              <Link href="/family" className="group flex min-h-tap items-center justify-between gap-3 px-5 py-3 hover:bg-black-elevated">
                <span>
                  <span className="block text-sm font-semibold text-white">Family and sponsorship</span>
                  <span className="mt-0.5 block text-xs text-white-muted">Manage dependents or share a funding link</span>
                </span>
                <Users className="h-4 w-4 shrink-0 text-green group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </nav>
          </section>

          <section aria-labelledby="visits-heading" className="overflow-hidden rounded-xl border border-black-border bg-black-card">
            <div className="flex flex-col gap-1 border-b border-black-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="visits-heading" className="text-sm font-bold text-white">Recent healthcare visits</h2>
                <p className="mt-0.5 text-xs text-white-muted">Automated 90% wallet payout with instant provider settlement</p>
              </div>
              <span className="w-fit rounded-md border border-bronze/30 bg-bronze/10 px-2 py-1 font-mono text-[10px] font-semibold text-bronze">
                10% copay rule
              </span>
            </div>
            <ol className="divide-y divide-black-border">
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
                <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{item.facilityName}</p>
                    <p className="mt-0.5 text-xs text-white-muted">{item.bundleName}</p>
                    <p className="mt-2 text-[11px] text-white-subtle">
                      {new Date(item.createdAt).toLocaleDateString()} - Patient copay {koboToNaira(item.patientCopayKobo)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-bold tabular-nums text-white">−{koboToNaira(item.walletPayoutKobo)}</p>
                    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-green">Settled via NIP</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="flex flex-col gap-3 border-y border-black-border py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">Need live HMO assistance?</h2>
              <p className="mt-0.5 text-xs text-white-muted">24/7 dedicated pilot desk for claims, approvals, and pharmacy inquiries</p>
            </div>
            <a
              href={`https://wa.me/${supportNumber}?text=${encodeURIComponent(
                "Hello MedWallet Support, I need assistance with my beta health wallet."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-tap items-center justify-center gap-2 rounded-lg bg-green px-4 py-2.5 text-xs font-bold text-white hover:bg-green-dark"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}