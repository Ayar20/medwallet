import Link from "next/link";
import { WifiOff, ShieldCheck, ArrowRight } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function OfflinePage() {
  return (
    <div className="relative min-h-screen bg-black-rich text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="absolute right-4 top-4">
        <ThemeToggle compact />
      </div>
      <div className="w-16 h-16 rounded-full bg-black-card border border-bronze/40 flex items-center justify-center text-bronze-light mb-6 shadow-lg shadow-black">
        <WifiOff className="w-8 h-8" />
      </div>

      <h1 className="text-2xl font-bold text-white mb-2">You Are Currently Offline</h1>
      <p className="text-white-muted text-sm max-w-xs md:max-w-md mb-8">
        No internet connection detected. But your <span className="text-green-light font-semibold">MedWallet HMO SmartCard</span> and <span className="text-bronze-light font-semibold">Offline TOTP</span> remain 100% active.
      </p>

      <div className="w-full max-w-sm md:max-w-md bg-black-card border border-black-border rounded-xl p-4 text-left mb-6">
        <div className="flex items-center gap-3 mb-2">
          <ShieldCheck className="w-5 h-5 text-green-light shrink-0" />
          <span className="text-sm font-semibold text-white">Instant Point-of-Care Access</span>
        </div>
        <p className="text-xs text-white-muted pl-8 leading-relaxed">
          Show your rotating 30s QR or 6-digit TOTP code to any accredited clinic or pharmacy nurse.
        </p>
      </div>

      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 bg-green hover:bg-green-dark text-white font-medium px-6 py-3.5 rounded-xl min-h-tap transition-all shadow-md"
      >
        <span>Open Offline SmartCard</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
