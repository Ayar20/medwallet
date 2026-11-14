import crypto from "crypto";
import * as OTPAuth from "otpauth";

const SECRET_SALT = process.env.NEXTAUTH_SECRET;
if (!SECRET_SALT && process.env.NODE_ENV === "production") {
  throw new Error("CRITICAL SECURITY CONFIGURATION ERROR: NEXTAUTH_SECRET environment variable is missing.");
}
const EFFECTIVE_SALT = SECRET_SALT || "medwallet-dev-fallback-salt-only-for-local-testing";

/**
 * Generates a 4-digit claim verification OTP and its SHA-256 hash.
 */
export function generateClaimOTP(): { otp: string; hash: string } {
  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  const hash = crypto
    .createHash("sha256")
    .update(`${otp}:${EFFECTIVE_SALT}`)
    .digest("hex");
  return { otp, hash };
}

/**
 * Validates a submitted 4-digit OTP against the stored SHA-256 hash.
 */
export function verifyClaimOTP(otp: string, storedHash: string): boolean {
  const computedHash = crypto
    .createHash("sha256")
    .update(`${otp}:${EFFECTIVE_SALT}`)
    .digest("hex");
  return crypto.timingSafeEqual(Buffer.from(computedHash), Buffer.from(storedHash));
}

/**
 * Generates a standard base32 TOTP secret for offline enrollee authentication.
 */
export function generateTOTPSecret(): string {
  const totp = new OTPAuth.TOTP({
    issuer: "MedWallet",
    label: "Offline SmartCard",
    algorithm: "SHA1",
    digits: 6,
    period: 30,
  });
  return totp.secret.base32;
}

/**
 * Generates the current live 6-digit TOTP token using the secret.
 */
export function getCurrentTOTP(secretBase32: string): string {
  const totp = new OTPAuth.TOTP({
    issuer: "MedWallet",
    label: "Offline SmartCard",
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secretBase32),
  });
  return totp.generate();
}

/**
 * Verifies a 6-digit TOTP token within a ±1 period (30s) drift window.
 */
export function verifyTOTP(secretBase32: string, token: string): boolean {
  try {
    const totp = new OTPAuth.TOTP({
      issuer: "MedWallet",
      label: "Offline SmartCard",
      algorithm: "SHA1",
      digits: 6,
      period: 30,
      secret: OTPAuth.Secret.fromBase32(secretBase32),
    });
    const delta = totp.validate({ token, window: 1 });
    return delta !== null;
  } catch (err) {
    return false;
  }
}
