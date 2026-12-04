"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert, LogOut, ShieldCheck, Building2, Banknote } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/login";
    }
  };

  const navItems = [
    {
      label: "Accredited Providers",
      href: "/admin/providers",
      icon: Building2,
      active: pathname === "/admin/providers",
    },
    {
      label: "Clause 5 Refunds",
      href: "/admin/refunds",
      icon: Banknote,
      active: pathname === "/admin/refunds",
    },
  ];

  return (
    <div className="min-h-screen bg-black-rich text-white flex flex-col justify-between">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-black-border bg-black-card">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-black-elevated border border-black-border flex items-center justify-center p-0.5 overflow-hidden">
              <img src="/logo.png" alt="MedWallet Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-black text-white">MedWallet Operations Console</h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/15 text-white border border-white/30 uppercase">
                  Software Owner Admin
                </span>
              </div>
              <p className="text-[11px] text-white-muted font-mono">
                Care Giver Network • Point-of-Care Provisioning • NIP Settlement Switch
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle compact />
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black-elevated border border-black-border">
              <ShieldCheck className="w-4 h-4 text-green-light" />
              <div className="text-left">
                <p className="text-xs font-bold text-white leading-tight">Dr. K. Bello</p>
                <p className="text-[9px] text-white-muted font-mono">admin@medwallet.ng</p>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 text-xs text-white-muted hover:text-red-400 px-3 py-1.5 rounded-lg border border-black-border bg-black-elevated hover:bg-red-950/40 hover:border-red-500/40 min-h-tap transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <nav aria-label="Operations sections" className="max-w-6xl mx-auto px-6 flex items-center gap-2 border-t border-black-border">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
                  item.active
                    ? "border-green text-green bg-green/5"
                    : "border-transparent text-white-muted hover:text-white hover:border-black-border"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto w-full px-6 py-6 flex-1">{children}</main>

      <footer className="border-t border-black-border py-4 text-center text-[11px] text-white-muted bg-black-card">
        MedWallet Core TPA Switch • Software Owner Administration Console • Confidential
      </footer>
    </div>
  );
}
