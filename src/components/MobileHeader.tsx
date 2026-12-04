"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export function MobileHeader() {
  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/login";
    }
  };

  return (
    <div className="md:hidden flex items-center justify-between px-4 py-3 bg-black-card border-b border-black-border sticky top-0 z-40">
      <Link href="/dashboard" className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-black-elevated border border-black-border overflow-hidden flex items-center justify-center p-1">
          <img src="/logo.png" alt="MedWallet Logo" className="w-full h-full object-contain" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-black text-white text-sm">MedWallet</span>
            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-extrabold uppercase bg-green/15 text-green-light border border-green/30 tracking-wider">
              Enrollee
            </span>
          </div>
          <p className="text-[10px] text-white-muted font-medium">Adaeze Okonkwo</p>
        </div>
      </Link>

      <div className="flex items-center gap-2">
        <ThemeToggle compact />
        <button
          onClick={handleSignOut}
          title="Sign Out"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black-card hover:bg-red-950/40 border border-black-border hover:border-red-500/40 text-white-muted hover:text-red-400 text-xs font-bold transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="text-[10px]">Sign Out</span>
        </button>
      </div>
    </div>
  );
}