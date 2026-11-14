"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, QrCode, Building2, Users, Wallet } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { label: "My Card", href: "/dashboard", icon: CreditCard },
    { label: "Check-In", href: "/checkin", icon: QrCode },
    { label: "Care Near Me", href: "/providers", icon: Building2 },
    { label: "Family", href: "/family", icon: Users },
    { label: "Wallet", href: "/wallet", icon: Wallet },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0d0d10]/95 backdrop-blur-2xl border-t border-white/10 safe-area-pb shadow-[0_-10px_30px_rgba(0,0,0,0.8)]">
      <div className="max-w-md mx-auto flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 h-full min-h-tap gap-1 transition-all ${
                isActive
                  ? "text-green-light font-black scale-105"
                  : "text-white-muted hover:text-white"
              }`}
            >
              <div
                className={`p-1 rounded-xl transition-all ${
                  isActive ? "bg-green/15 border border-green/30" : "bg-transparent"
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? "text-green-light stroke-[2.5]" : "stroke-[1.8]"
                  }`}
                />
              </div>
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}