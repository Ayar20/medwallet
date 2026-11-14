import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // 96-bit IV recommended for GCM
const TAG_LENGTH = 16; // 128-bit auth tag

/**
 * Returns a 32-byte encryption key from environment variable or throws.
 */
function getEncryptionKey(): Buffer {
  const hexOrStringKey =
    process.env.TOTP_ENCRYPTION_KEY ||
    (process.env.NODE_ENV !== "production"
      ? "0123456789abcdef0123456789abcdef" // 32-char default for local development
      : "");

  if (!hexOrStringKey || hexOrStringKey.length < 32) {
    throw new Error(
      "CRITICAL: TOTP_ENCRYPTION_KEY must be a valid 32-byte secret string."
    );
  }

  return Buffer.from(hexOrStringKey.slice(0, 32), "utf-8");
}

/**
 * Encrypts a plaintext string (e.g. TOTP base32 secret) using AES-256-GCM.
 * Output format: "iv:ciphertext:authTag" in hex.
 */
export function encryptSecret(plainText: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return `${iv.toString("hex")}:${encrypted.toString("hex")}:${tag.toString(
    "hex"
  )}`;
}

/**
 * Decrypts an AES-256-GCM ciphertext string.
 */
export function decryptSecret(encryptedPayload: string): string {
  const parts = encryptedPayload.split(":");
  if (parts.length !== 3) {
    // If not in encrypted format (e.g. legacy plain demo seed), return as is
    return encryptedPayload;
  }

  const [ivHex, cipherHex, tagHex] = parts;
  const key = getEncryptionKey();
  const iv = Buffer.from(ivHex, "hex");
  const ciphertext = Buffer.from(cipherHex, "hex");
  const tag = Buffer.from(tagHex, "hex");

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}
