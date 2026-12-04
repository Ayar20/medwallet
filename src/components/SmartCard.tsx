"use client";

import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { RefreshCw, Copy, Check } from "lucide-react";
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
  const [qrTimestamp, setQrTimestamp] = useState<number>(0);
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
      setQrTimestamp(now);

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
    ts: qrTimestamp,
  });

  return (
    <section aria-label="MedWallet member card" className="relative overflow-hidden rounded-xl border border-black-border bg-black-card shadow-sm">
      <div className="h-1 bg-green" />
      <div className="p-5">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-black-elevated border border-black-border flex items-center justify-center p-1 overflow-hidden">
            <img src="/logo.png" alt="MedWallet Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight text-white">MedWallet HMO</h2>
            </div>
            <p className="text-[11px] text-white-muted mt-0.5">
              {planTier === "solo_500" ? "Solo Care" : planTier === "family_1500" ? "Family Shield" : "Diaspora Direct"} plan
            </p>
          </div>
        </div>

        <div className="shrink-0 rounded-md border border-green/30 bg-green/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-green">
          Active
        </div>
      </div>

      <div className="grid grid-cols-[auto_1fr] items-center gap-4 border-y border-black-border py-4">
        <div role="img" aria-label="Rotating MedWallet check-in QR code" className="rounded-lg border border-black-border bg-white p-2">
          <QRCodeSVG value={qrPayload} size={88} level="M" />
        </div>

        <div className="min-w-0 space-y-3">
          <div>
            <span className="text-[10px] text-white-muted uppercase font-semibold tracking-wide block">Enrollee name</span>
            <p className="text-sm font-bold text-white truncate mt-0.5">{fullName}</p>
          </div>

          <div>
            <span className="text-[10px] text-white-muted uppercase font-semibold tracking-wide block">Enrollee ID</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-sm font-mono font-bold tabular-nums text-green">{enrolleeCode}</span>
              <button
                onClick={copyCode}
                className="inline-flex min-h-tap min-w-tap items-center justify-center rounded-md border border-black-border text-white-muted hover:bg-black-elevated hover:text-white transition-colors"
                title="Copy enrollee ID"
                aria-label="Copy enrollee ID"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-4 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] text-white-muted font-semibold">Offline code</span>
          <span className="font-mono text-base font-bold tracking-widest tabular-nums text-white px-2.5 py-1 rounded-md bg-black-elevated border border-black-border">
            {totpCode}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono text-white-muted" aria-live="off">
          <RefreshCw className="w-3.5 h-3.5 text-green" />
          <span className="text-white font-semibold">{remainingSeconds}s</span>
        </div>
      </div>
      <p className="mt-3 text-[10px] text-white-subtle">{consecutiveWeeks} consecutive weeks paid</p>
      </div>
    </section>
  );
}