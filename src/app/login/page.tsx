"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  Stethoscope,
  ShieldAlert,
  ArrowRight,
  Lock,
  Phone,
  Mail,
  Building2,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

type RoleType = "enrollee" | "care_giver" | "admin";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const redirectParam = searchParams.get("redirect");

  const [activeRole, setActiveRole] = useState<RoleType>("enrollee");
  const [identifier, setIdentifier] = useState("+2348012345678");
  const [pin, setPin] = useState("1234");
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Sync default credentials when switching role tab
  useEffect(() => {
    setErrorMsg("");
    if (activeRole === "enrollee") {
      setIdentifier("+2348012345678");
      setPin("1234");
    } else if (activeRole === "care_giver") {
      setIdentifier("1234");
      setPin("9921");
    } else if (activeRole === "admin") {
      setIdentifier("admin@medwallet.ng");
      setPin("admin2026");
    }
  }, [activeRole]);

  // Translate URL error codes
  const getBannerNotice = () => {
    if (errorParam === "enrollee_required") {
      return "Access restricted: Please sign in with an Enrollee account to access this section.";
    }
    if (errorParam === "caregiver_required") {
      return "Access restricted: Care Giver terminal credentials required for point-of-care adjudication.";
    }
    if (errorParam === "admin_required") {
      return "Access restricted: Software Owner / Admin clearance required.";
    }
    return null;
  };

  const bannerNotice = getBannerNotice();

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: activeRole,
          identifier,
          pin,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || "Authentication failed");
        setLoading(false);
        return;
      }

      const destination =
        redirectParam && !redirectParam.startsWith("/login")
          ? redirectParam
          : data.redirect;

      window.location.href = destination;
    } catch {
      setErrorMsg("Network connection error. Please try again.");
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role: RoleType, id: string, code: string) => {
    setActiveRole(role);
    setIdentifier(id);
    setPin(code);
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          identifier: id,
          pin: code,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        window.location.href = data.redirect;
      } else {
        setErrorMsg(data.message || "Failed to authenticate demo account");
        setLoading(false);
      }
    } catch {
      setErrorMsg("Network error logging into demo session.");
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-black-rich text-white flex flex-col justify-center items-center px-4 py-10 selection:bg-green-500/30 selection:text-white">
      <div className="absolute right-4 top-4 z-20">
        <ThemeToggle compact />
      </div>
      <div className="w-[calc(100vw-2rem)] max-w-[440px] space-y-6 relative z-10">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center">
            <div className="w-14 h-14 rounded-lg bg-black-card border border-black-border p-2 flex items-center justify-center overflow-hidden">
              <img
                src="/logo.png"
                alt="MedWallet Logo"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-2xl font-black tracking-tight text-white">MedWallet</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-green/15 text-green-light border border-green/30">
                Pilot v2.4
              </span>
            </div>
            <p className="text-xs text-white-muted mt-1 mx-auto max-w-full text-balance">
              Offline-First Micro-Health Wallet & Instant Claim Settlement
            </p>
          </div>
        </div>

        {/* Access Notice Banner if Redirected */}
        {bannerNotice && (
          <div className="p-3.5 rounded-2xl bg-bronze/10 border border-bronze/40 text-white text-xs flex items-start gap-2.5 backdrop-blur-md animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-4 h-4 text-bronze-light shrink-0 mt-0.5" />
            <span className="text-white-off leading-relaxed">{bannerNotice}</span>
          </div>
        )}

        {/* Error message */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-red-950/40 border border-red-500/50 text-white text-xs flex items-start gap-2.5 backdrop-blur-md animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span className="text-red-200">{errorMsg}</span>
          </div>
        )}

        <div className="bg-black-card border border-black-border rounded-xl p-5 sm:p-6 shadow-sm space-y-5">
          {/* Segmented Role Tabs */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-white-muted uppercase tracking-wider block">
              Select Portal Access
            </label>
            <div className="grid grid-cols-3 border border-black-border divide-x divide-black-border">
              {[
                { id: "enrollee", label: "Enrollee", icon: User },
                { id: "care_giver", label: "Care Giver", icon: Stethoscope },
                { id: "admin", label: "Admin", icon: ShieldAlert },
              ].map((roleTab) => {
                const Icon = roleTab.icon;
                const isSelected = activeRole === roleTab.id;
                return (
                  <button
                    key={roleTab.id}
                    type="button"
                    onClick={() => setActiveRole(roleTab.id as RoleType)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-bold transition-colors min-h-tap ${
                      isSelected
                        ? "bg-green text-white"
                        : "text-white-muted hover:text-white hover:bg-black-elevated"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{roleTab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Role Context Helper Banner */}
          <div className="px-3.5 py-2.5 rounded-md bg-black-elevated border border-black-border flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-green animate-pulse shrink-0" />
              <p className="text-[11px] text-white-muted truncate">
                {activeRole === "enrollee" && "Member Health Wallet & SmartCard"}
                {activeRole === "care_giver" && "Accredited Clinic & Pharmacy Terminal"}
                {activeRole === "admin" && "Super Admin & Clause 5 NIP Switch"}
              </p>
            </div>
            <span className="text-[10px] font-mono font-bold text-bronze-light shrink-0">
              {activeRole === "enrollee" && "SOLO / FAMILY"}
              {activeRole === "care_giver" && "NIP 0.6s"}
              {activeRole === "admin" && "ROOT CLEARANCE"}
            </span>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Identifier input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white-muted uppercase tracking-wider block">
                {activeRole === "enrollee" && "Phone Number or Enrollee ID"}
                {activeRole === "care_giver" && "4-Digit Facility Code"}
                {activeRole === "admin" && "Admin Email Address"}
              </label>

              <div className="relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white-muted group-focus-within:text-green-light transition-colors pointer-events-none">
                  {activeRole === "enrollee" && <Phone className="w-4 h-4" />}
                  {activeRole === "care_giver" && <Building2 className="w-4 h-4" />}
                  {activeRole === "admin" && <Mail className="w-4 h-4" />}
                </div>

                <input
                  type={activeRole === "admin" ? "email" : "text"}
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    activeRole === "enrollee"
                      ? "+2348012345678 or DWSA-884-921"
                      : activeRole === "care_giver"
                      ? "e.g. 1234 (Covenant Rx) or 3456"
                      : "admin@medwallet.ng"
                  }
                  className="w-full bg-black-card border border-black-border rounded-md pl-10 pr-4 py-3 text-sm text-white placeholder-white-subtle outline-none focus:border-green-light focus:ring-2 focus:ring-green/20 min-h-tap font-mono transition-colors"
                />
              </div>
            </div>

            {/* PIN / Password input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-white-muted uppercase tracking-wider">
                  {activeRole === "enrollee" && "4-Digit Member PIN"}
                  {activeRole === "care_giver" && "Staff Terminal PIN"}
                  {activeRole === "admin" && "Admin Master Passcode"}
                </label>
                <span className="text-[10px] text-white-muted font-mono">
                  {activeRole === "enrollee" ? "Default: 1234" : "Default: 9921"}
                </span>
              </div>

              <div className="relative group">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white-muted group-focus-within:text-green-light transition-colors pointer-events-none">
                  <Lock className="w-4 h-4" />
                </div>

                <input
                  type={showPin ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  className="w-full bg-black-card border border-black-border rounded-md pl-10 pr-11 py-3 text-sm text-white placeholder-white-subtle outline-none focus:border-green-light focus:ring-2 focus:ring-green/20 min-h-tap font-mono tracking-widest transition-colors"
                />

                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white-muted hover:text-white p-1 transition-colors"
                  title={showPin ? "Hide passcode" : "Show passcode"}
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit CTA */}
            <button
              type="submit"
              disabled={loading}
              className="w-full relative group overflow-hidden py-3.5 px-4 rounded-md bg-green hover:bg-green-dark text-white font-bold text-sm shadow-sm disabled:opacity-50 transition-colors min-h-tap flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Authenticating Session...</span>
                </div>
              ) : (
                <>
                  <span>
                    {activeRole === "enrollee" && "Sign In to Member Wallet"}
                    {activeRole === "care_giver" && "Launch Provider Terminal"}
                    {activeRole === "admin" && "Open Operations Console"}
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* 1-Click Evaluation Profiles */}
        <div className="bg-black-card border border-black-border rounded-xl p-5 space-y-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-bronze-light" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                1-Click Evaluation Profiles
              </span>
            </div>
            <span className="text-[10px] text-green-light font-mono font-bold">Fast-Sign In</span>
          </div>

          <div className="space-y-2">
            {/* Enrollee Demo Pill */}
            <button
              type="button"
              onClick={() => handleQuickDemo("enrollee", "+2348012345678", "1234")}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-md bg-transparent hover:bg-black-elevated border-b border-black-border text-left transition-colors min-h-tap group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-md bg-green/10 text-green-light border border-green/20 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-green-light transition-colors">
                    Adaeze Okonkwo
                  </p>
                  <p className="text-[10px] text-white-muted font-mono">Enrollee • DWSA-884-921</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-green-light px-2.5 py-1 rounded-md bg-green/10 border border-green/30 flex items-center gap-1">
                <span>Enter</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </button>

            {/* Care Giver Demo Pill */}
            <button
              type="button"
              onClick={() => handleQuickDemo("care_giver", "1234", "9921")}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-md bg-transparent hover:bg-black-elevated border-b border-black-border text-left transition-colors min-h-tap group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-md bg-bronze/10 text-bronze-light border border-bronze/20 flex items-center justify-center shrink-0">
                  <Stethoscope className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-bronze-light transition-colors">
                    Covenant Pharmacy & Wellness
                  </p>
                  <p className="text-[10px] text-white-muted font-mono">Care Giver • Code: 1234</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-bronze-light px-2.5 py-1 rounded-md bg-bronze/10 border border-bronze/30 flex items-center gap-1">
                <span>Enter</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </button>

            {/* Admin Demo Pill */}
            <button
              type="button"
              onClick={() => handleQuickDemo("admin", "admin@medwallet.ng", "admin2026")}
              className="w-full flex items-center justify-between gap-3 p-3 rounded-md bg-transparent hover:bg-black-elevated border-b border-black-border text-left transition-colors min-h-tap group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-md bg-black-elevated text-white border border-black-border flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Dr. K. Bello (Software Owner)</p>
                  <p className="text-[10px] text-white-muted font-mono">Admin • Clause 5 Refunds & Audit</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-white px-2.5 py-1 rounded-lg bg-white/10 border border-white/20 flex items-center gap-1">
                <span>Enter</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </button>
          </div>
        </div>

        {/* Security & Trust Footer */}
        <div className="text-center space-y-2 pt-2">
          <div className="flex items-center justify-center gap-4 text-[10px] text-white-muted">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-green-light" />
              <span>256-Bit TOTP Encrypted</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-bronze-light" />
              <span>NIP Instant Settlement</span>
            </span>
          </div>

          <p className="text-[10px] text-white-subtle">
            MedWallet HMO • Digital World Systems Africa (DWSA) • Closed-Beta
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black-rich flex items-center justify-center text-white text-xs">
          <div className="w-6 h-6 border-2 border-green border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}