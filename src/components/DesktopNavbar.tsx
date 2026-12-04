"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  QrCode,
  Building2,
  Users,
  Wallet,
  LogOut,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export function DesktopNavbar() {
  const pathname = usePathname();
  const router = useRouter();

  const navLinks = [
    { label: "My Card", href: "/dashboard", icon: CreditCard },
    { label: "Point-of-Care", href: "/checkin", icon: QrCode },
    { label: "Care Directory", href: "/providers", icon: Building2 },
    { label: "Family Sponsor", href: "/family", icon: Users },
    { label: "Wallet & Mandates", href: "/wallet", icon: Wallet },
  ];

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/login";
    }
  };

  return (
    <header className="hidden md:block sticky top-0 z-50 bg-black-card border-b border-black-border">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand Logo & Tagline */}
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-black-elevated border border-black-border overflow-hidden flex items-center justify-center p-1">
            <img src="/logo.png" alt="MedWallet Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-white text-base tracking-tight">MedWallet</span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-green/15 text-green-light border border-green/30 tracking-wider">
                Enrollee
              </span>
            </div>
            <p className="text-[10px] text-white-muted font-medium">Offline-First Micro-Health Wallet</p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="Enrollee sections" className="flex items-center gap-1 border-x border-black-border px-2">
          {navLinks.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? "bg-green/10 text-green-dark border-b-2 border-green"
                      : "text-white-muted hover:text-white hover:bg-black-elevated border-b-2 border-transparent"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white stroke-[2.5]" : "stroke-[2]"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Authenticated Enrollee User Profile & Sign Out */}
        <div className="flex items-center gap-3">
          <ThemeToggle compact />
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-black-border bg-black-elevated">
            <div className="w-6 h-6 rounded-full bg-green/20 border border-green/40 text-green-light flex items-center justify-center text-[10px] font-black">
              AO
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-white leading-tight">Adaeze Okonkwo</p>
              <p className="text-[9px] text-white-muted font-mono">DWSA-884-921</p>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            title="Sign Out"
            className="flex items-center gap-1 px-3 py-2 rounded-lg bg-black-card hover:bg-red-950/40 border border-black-border hover:border-red-500/40 text-white-muted hover:text-red-400 text-xs font-bold transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="text-[11px]">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}