"use client";

import { Stethoscope, LogOut, Building } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function ProviderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/login";
    }
  };

  return (
    <div className="min-h-screen bg-black-rich text-white flex flex-col justify-between">
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-[#0c0c0e]/95 backdrop-blur-xl px-4 py-3.5 sticky top-0 z-40 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-black-card border border-bronze/40 flex items-center justify-center p-1 shadow-md shadow-bronze/10 overflow-hidden">
              <img src="/logo.png" alt="MedWallet Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-black text-white">MedWallet Care Terminal</h1>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-bronze/20 text-bronze-light border border-bronze/40 uppercase tracking-wider">
                  Care Giver
                </span>
              </div>
              <p className="text-[10px] text-white-muted font-mono">
                Point-of-Care Claim Adjudication & Instant NIP Settlement
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle compact />
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black-card border border-white/10">
              <Building className="w-3.5 h-3.5 text-bronze-light" />
              <div className="text-left">
                <p className="text-xs font-bold text-white leading-tight">Accredited Provider</p>
                <p className="text-[9px] text-white-muted font-mono">Covenant Rx / Benue Clinic</p>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 text-xs text-white-muted hover:text-red-400 px-3 py-2 rounded-xl border border-white/10 bg-black-card hover:bg-red-950/40 hover:border-red-500/40 min-h-tap transition-colors font-bold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto w-full px-4 py-6 flex-1">{children}</main>

      <footer className="border-t border-black-border py-4 text-center text-[11px] text-white-muted bg-black-card">
        MedWallet Instant-Claim HMO TPA Switch • Care Giver Terminal • Point-of-Care Portal
      </footer>
    </div>
  );
}
