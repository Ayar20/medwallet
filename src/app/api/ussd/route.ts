/**
 * USSD State Machine — POST /api/ussd
 *
 * Handles Africa's Talking / generic USSD gateway format.
 * Request: application/x-www-form-urlencoded
 * Fields:  sessionId | serviceCode | phoneNumber | text
 *
 * Response: text/plain — prefixed with:
 *   CON  → session continues (show menu)
 *   END  → session terminates (show final message)
 */

import { NextRequest, NextResponse } from "next/server";
import { memoryStore } from "@/lib/db/mock-data";
import { generateClaimOTP } from "@/lib/utils/otp";
import { sendOTP } from "@/lib/adapters/termii";
import { koboToNaira } from "@/lib/utils/money";

// USSD bundle menu options → tariff IDs from SEED_TARIFFS
const USSD_BUNDLE_MAP: Record<string, string> = {
  "1": "t1111111-1111-1111-1111-111111111111", // Malaria RDT + ACT
  "2": "t4444444-4444-4444-4444-444444444444", // Typhoid / GI (Acute Diarrhoea)
  "3": "t5555555-5555-5555-5555-555555555555", // General Consultation
};

function textReply(body: string, status = 200): NextResponse {
  return new NextResponse(body, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  // Parse form-urlencoded body
  let formText: string;
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/x-www-form-urlencoded")) {
      const body = await request.formData();
      formText = (body.get("text") as string) ?? "";
      var sessionId = (body.get("sessionId") as string) ?? "";
      var phoneNumber = (body.get("phoneNumber") as string) ?? "";
    } else {
      // JSON fallback for unit tests
      const json = (await request.json()) as {
        sessionId?: string;
        phoneNumber?: string;
        text?: string;
      };
      sessionId = json.sessionId ?? "";
      phoneNumber = json.phoneNumber ?? "";
      formText = json.text ?? "";
    }
  } catch {
    return textReply("END Service temporarily unavailable. Please try again.");
  }

  // Normalise phone to E.164 +234 format
  const phone = phoneNumber.startsWith("+")
    ? phoneNumber
    : `+${phoneNumber}`;

  // Split navigation depth
  const inputs = formText.split("*");
  const root = inputs[0];

  // ── ROOT MENU (text === '') ──────────────────────────────────────────────
  if (root === "") {
    return textReply(
      "CON Welcome to MedWallet 🏥\n" +
        "Nigeria Instant-Claim Health Wallet\n\n" +
        "1. Check Balance & Status\n" +
        "2. View Dedicated NUBAN\n" +
        "3. Check In & Get Claim OTP"
    );
  }

  // ── OPTION 1: Check Balance & Status ───────────────────────────────────
  if (root === "1") {
    const record = memoryStore.findPolicyByCodeOrPhone(phone);
    if (!record) {
      return textReply(
        "END Account not found. Please register via the\n" +
          "MedWallet app or dial back to onboard."
      );
    }
    const { policy } = record;
    const usedCoverage = policy.usedCoverageKobo ?? 0;
    const remaining = policy.annualCoverageLimitKobo - usedCoverage;
    const tierLabel: Record<string, string> = {
      solo_500: "Solo Care ₦500/wk",
      family_1500: "Family Shield ₦1,500/wk",
      diaspora_usd: "Diaspora Parent $10/mo",
    };
    return textReply(
      "END MedWallet Account Summary\n" +
        "─────────────────────\n" +
        `Plan: ${tierLabel[policy.planTier] ?? policy.planTier}\n` +
        `Streak: ${policy.consecutiveWeeksPaid ?? 0} Wks 🔥\n` +
        `Available: ${koboToNaira(remaining)}\n` +
        `Status: ${policy.status.toUpperCase()}`
    );
  }

  // ── OPTION 2: View Dedicated NUBAN ──────────────────────────────────────
  if (root === "2") {
    const record = memoryStore.findPolicyByCodeOrPhone(phone);
    if (!record) {
      return textReply(
        "END Account not found. Please register via the MedWallet app."
      );
    }
    const { policy } = record;
    return textReply(
      "END Your MedWallet Dedicated NUBAN\n" +
        "─────────────────────\n" +
        `Bank: ${policy.virtualBankName}\n` +
        `Acct: ${policy.virtualNuban}\n` +
        "Weekly Dues: ₦500\n" +
        "Transfer your weekly premium to\n" +
        "activate or maintain coverage."
    );
  }

  // ── OPTION 3: Check In & Get Claim OTP ──────────────────────────────────
  if (root === "3") {
    // Step 1: Ask for 4-digit facility code
    if (inputs.length === 1) {
      return textReply(
        "CON Enter 4-digit Facility Code\n" +
          "(shown at the clinic/pharmacy counter):"
      );
    }

    // Step 2: Ask for ailment bundle choice
    if (inputs.length === 2) {
      const facilityCode = inputs[1].trim();
      const provider = memoryStore.findProviderByCode(facilityCode);
      if (!provider) {
        return textReply(
          "END Invalid facility code. Please check\n" +
            "the 4-digit code displayed at the counter."
        );
      }
      return textReply(
        "CON Select Ailment Bundle:\n" +
          "1. Malaria (RDT + ACT Drugs) ₦3,500\n" +
          "2. Typhoid / GI Bundle        ₦1,800\n" +
          "3. General Consultation       ₦4,500"
      );
    }

    // Step 3: Validate, adjudicate, generate OTP, dispatch SMS
    if (inputs.length === 3) {
      const facilityCode = inputs[1].trim();
      const bundleChoice = inputs[2].trim();

      const provider = memoryStore.findProviderByCode(facilityCode);
      if (!provider) {
        return textReply(
          "END Invalid facility code. Session ended."
        );
      }

      const tariffId = USSD_BUNDLE_MAP[bundleChoice];
      if (!tariffId) {
        return textReply(
          "END Invalid bundle selection. Please dial\n" +
            "*384# again and choose 1, 2 or 3."
        );
      }

      const record = memoryStore.findPolicyByCodeOrPhone(phone);
      if (!record) {
        return textReply(
          "END Account not found. Please register\n" +
            "via the MedWallet app first."
        );
      }

      const { policy } = record;

      // Policy must be active
      if (policy.status !== "active") {
        return textReply(
          `END Your policy is currently ${policy.status.toUpperCase()}.\n` +
            "Please top-up your NUBAN to restore coverage."
        );
      }

      // Waiting period: primary_clinic requires ≥ 2 weeks paid
      if (
        (policy.consecutiveWeeksPaid ?? 0) < 2 &&
        provider.facilityType === "primary_clinic"
      ) {
        return textReply(
          "END Waiting period not met.\n" +
            "Primary clinic visits require at least\n" +
            "2 consecutive weeks of payments.\n" +
            "Pharmacies are available from Week 1."
        );
      }

      const tariff = memoryStore.tariffs.find((t) => t.id === tariffId);
      if (!tariff) {
        return textReply("END Bundle unavailable. Please try again.");
      }

      // Coverage limit check
      const usedCoverage = policy.usedCoverageKobo ?? 0;
      const remaining = policy.annualCoverageLimitKobo - usedCoverage;
      const copayPercent = tariff.copayPercent ?? 10;
      const walletPayout = Math.round(
        (tariff.fixedPriceKobo * (100 - copayPercent)) / 100
      );
      if (walletPayout > remaining) {
        return textReply(
          `END Coverage limit reached.\n` +
            `Remaining: ${koboToNaira(remaining)}\n` +
            `Required: ${koboToNaira(walletPayout)}\n` +
            "Contact MedWallet support."
        );
      }

      // Generate OTP + create pending claim
      const { otp, hash } = generateClaimOTP();
      const claimId = `ussd-claim-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;

      memoryStore.claims.push({
        id: claimId,
        policyId: policy.id,
        providerId: provider.id,
        tariffId: tariff.id,
        totalAmountKobo: tariff.fixedPriceKobo,
        walletPayoutKobo: walletPayout,
        patientCopayKobo: tariff.fixedPriceKobo - walletPayout,
        status: "awaiting_otp",
        otpCodeHash: hash,
        failedOtpAttempts: 0,
        payoutReference: null,
        settledAt: null,
        createdAt: new Date(),
      } as never);

      // Dispatch OTP via SMS (mock-safe)
      try {
        await sendOTP(phone, otp);
      } catch (err) {
        console.error("[USSD] SMS dispatch failed:", err);
        // Non-fatal in mock mode — OTP still created
      }

      return textReply(
        "END Claim request logged! ✅\n" +
          "─────────────────────\n" +
          `Facility: ${provider.facilityName}\n` +
          `Bundle: ${tariff.bundleName}\n` +
          `Copay Due: ${koboToNaira(tariff.fixedPriceKobo - walletPayout)}\n\n` +
          "Your 4-digit approval OTP has been\n" +
          "sent via SMS. Show it to the pharmacist."
      );
    }

    // Unexpected depth
    return textReply(
      "END Invalid session state. Please dial back and try again."
    );
  }

  // ── UNRECOGNISED INPUT ──────────────────────────────────────────────────
  return textReply(
    "END Invalid option. Please dial *384# again\n" +
      "and select 1, 2 or 3."
  );
}
