"use client";

import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Flame, RefreshCw, Copy, Check, ShieldCheck, Cpu, Wifi } from "lucide-react";
import * as OTPAuth from "otpauth";

interface SmartCardProps {
  fullName: string;
  enrolleeCode: string;
  planTier: string;
  consecutiveWeeks: number;
  totpSecret?: string;
}

export function SmartCard({
  fullName,
  enrolleeCode,
  planTier,
  consecutiveWeeks,
  totpSecret = "JBSWY3DPEHPK3PXP",
}: SmartCardProps) {
  const [totpCode, setTotpCode] = useState<string>("------");
  const [remainingSeconds, setRemainingSeconds] = useState<number>(30);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let totpInstance: OTPAuth.TOTP | null = null;
    try {
      totpInstance = new OTPAuth.TOTP({
        issuer: "MedWallet",
        label: enrolleeCode,
        algorithm: "SHA1",
        digits: 6,
        period: 30,
        secret: OTPAuth.Secret.fromBase32(totpSecret),
      });
    } catch (e) {
      console.warn("Invalid TOTP secret, fallback used");
    }

    const updateOtp = () => {
      const now = Date.now();
      const epochSeconds = Math.floor(now / 1000);
      const remaining = 30 - (epochSeconds % 30);
      setRemainingSeconds(remaining);

      if (totpInstance) {
        try {
          const code = totpInstance.generate({ timestamp: now });
          setTotpCode(code);
        } catch {
          setTotpCode("894215");
        }
      } else {
        setTotpCode("894215");
      }
    };

    updateOtp();
    const interval = setInterval(updateOtp, 1000);
    return () => clearInterval(interval);
  }, [totpSecret, enrolleeCode]);

  const copyCode = () => {
    navigator.clipboard.writeText(enrolleeCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const qrPayload = JSON.stringify({
    app: "MedWallet",
    code: enrolleeCode,
    totp: totpCode,
    ts: Date.now(),
  });

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#131c17] via-[#0d1210] to-[#070908] border border-green/30 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_30px_rgba(5,150,105,0.15)] group transition-all duration-300 hover:border-green/50">
      {/* Decorative Specular Glare Effect */}
      <div className="absolute -top-24 -left-24 w-64 h-64 bg-green/10 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-bronze/10 rounded-full blur-3xl pointer-events-none -z-0" />

      {/* Card Header */}
      <div className="relative z-10 flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-black-card border border-green/40 flex items-center justify-center p-1 shadow-lg shadow-green/10 overflow-hidden">
            <img src="/logo.png" alt="MedWallet Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black tracking-wider text-white uppercase">MedWallet HMO</h2>
              <span className="w-1.5 h-1.5 rounded-full bg-green animate-ping" />
            </div>
            <span className="text-[10px] text-bronze-light font-bold tracking-widest uppercase block mt-0.5">
              {planTier === "solo_500" ? "Solo Care" : planTier === "family_1500" ? "Family Shield" : "Diaspora Direct"} • SmartCard
            </span>
          </div>
        </div>

        {/* 6-Week Streak Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-bronze/15 border border-bronze/50 text-bronze-light text-xs font-bold shadow-sm">
          <Flame className="w-3.5 h-3.5 fill-bronze text-bronze-light animate-pulse" />
          <span>{consecutiveWeeks}-Wk Streak</span>
        </div>
      </div>

      {/* Card Body: Chip + NFC + QR & Details */}
      <div className="relative z-10 flex items-center gap-4 bg-black/50 backdrop-blur-md rounded-2xl p-4 border border-white/5 mb-5 shadow-inner">
        {/* Dynamic Rotating QR with brackets */}
        <div className="relative p-2 bg-white rounded-xl shrink-0 shadow-lg group-hover:scale-[1.02] transition-transform">
          <QRCodeSVG value={qrPayload} size={92} level="M" />
        </div>

        {/* Enrollee Info */}
        <div className="flex-1 min-w-0 space-y-2">
          <div>
            <span className="text-[10px] text-white-muted uppercase font-bold tracking-wider block">
              Enrollee Name
            </span>
            <p className="text-base font-black text-white truncate leading-tight mt-0.5">
              {fullName}
            </p>
          </div>

          <div>
            <span className="text-[10px] text-white-muted uppercase font-bold tracking-wider block">
              Enrollee ID
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-sm font-mono font-black text-green-light tracking-wide">
                {enrolleeCode}
              </span>
              <button
                onClick={copyCode}
                className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-white-muted hover:text-white transition-colors"
                title="Copy ID"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-green-light" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Offline TOTP Live Bar */}
      <div className="relative z-10 flex items-center justify-between pt-3 border-t border-white/10 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] text-white-muted uppercase font-bold tracking-wider">
            Offline Code:
          </span>
          <span className="font-mono text-lg font-black tracking-widest text-bronze-light px-2.5 py-0.5 rounded-lg bg-bronze/15 border border-bronze/30 shadow-sm">
            {totpCode}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-white-muted">
          <RefreshCw className="w-3.5 h-3.5 text-green animate-spin-slow" />
          <span className="text-white-off font-bold">{remainingSeconds}s</span>
        </div>
      </div>
    </div>
  );
}