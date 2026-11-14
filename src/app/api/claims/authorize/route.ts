import { NextResponse } from "next/server";
import { memoryStore } from "@/lib/db/mock-data";
import { verifyClaimOTP, verifyTOTP } from "@/lib/utils/otp";
import { initiateNIPTransfer } from "@/lib/adapters/paystack";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { claimId, otpCode, isOfflineTOTP } = body;

    if (!claimId || !otpCode) {
      return NextResponse.json(
        { success: false, message: "claimId and otpCode are required" },
        { status: 400 }
      );
    }

    const claim = memoryStore.claims.find((c) => c.id === claimId);
    if (!claim) {
      return NextResponse.json({ success: false, message: "Claim not found" }, { status: 404 });
    }

    if (claim.status === "settled") {
      return NextResponse.json({ success: false, message: "Claim has already been settled" }, { status: 400 });
    }

    if (claim.status === "rejected" || claim.status === "flagged") {
      return NextResponse.json(
        {
          success: false,
          code: "CLAIM_LOCKED",
          message: "This claim is locked due to security policy or excessive failed verification attempts.",
        },
        { status: 403 }
      );
    }

    // Rate limiting: Maximum 3 failed attempts
    const failedAttempts = (claim as any).failedOtpAttempts || 0;
    if (failedAttempts >= 3) {
      claim.status = "flagged";
      return NextResponse.json(
        {
          success: false,
          code: "MAX_ATTEMPTS_EXCEEDED",
          message: "Maximum OTP verification attempts (3) exceeded. Claim flagged for audit.",
        },
        { status: 429 }
      );
    }

    const policy = memoryStore.policies.find((p) => p.id === claim.policyId);
    const user = memoryStore.users.find((u) => u.id === policy?.userId);
    const provider = memoryStore.providers.find((pr) => pr.id === claim.providerId);

    if (!policy || !provider) {
      return NextResponse.json({ success: false, message: "Invalid claim relationships" }, { status: 400 });
    }

    // ── 1. OTP Verification (Online 4-digit SMS hash OR Offline 6-digit TOTP) ───
    let isValidOtp = false;

    if (isOfflineTOTP || otpCode.length === 6) {
      // Offline TOTP SmartCard Verification via user's base32 secret
      if (user?.totpSecret) {
        isValidOtp = verifyTOTP(user.totpSecret, otpCode);
      }
    } else {
      // 4-digit SMS OTP verification against stored hash
      if (claim.otpCodeHash) {
        isValidOtp = verifyClaimOTP(otpCode, claim.otpCodeHash);
      }
    }

    if (!isValidOtp) {
      (claim as any).failedOtpAttempts = failedAttempts + 1;
      const remainingAttempts = 3 - (claim as any).failedOtpAttempts;

      if (remainingAttempts <= 0) {
        claim.status = "flagged";
      }

      return NextResponse.json(
        {
          success: false,
          code: "INVALID_OTP",
          remainingAttempts: Math.max(0, remainingAttempts),
          message:
            remainingAttempts > 0
              ? `Incorrect authorization code. ${remainingAttempts} attempt(s) remaining before claim lockout.`
              : "Claim locked due to 3 consecutive failed authorization attempts.",
        },
        { status: 401 }
      );
    }

    // ── 2. Provider Instant NIP Payout ──────────────────────────────────────────
    const nipResult = await initiateNIPTransfer({
      accountNumber: provider.accountNumber || "0123456789",
      bankCode: provider.bankCode || "058",
      amountKobo: claim.walletPayoutKobo,
      narration: `MedWallet HMO Instant Claim ${claim.id.slice(0, 8)}`,
    });

    // ── 3. Double-Entry Immutable Ledger Transaction ────────────────────────────
    const txGroupId = `tg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const settledTimestamp = new Date();

    // Balanced Entry 1: DEBIT Pooled Claims Float
    memoryStore.ledger.push({
      id: `l-${Date.now()}-1`,
      transactionGroupId: txGroupId,
      accountType: "pooled_claims_float",
      direction: "DEBIT",
      amountKobo: claim.walletPayoutKobo,
      referenceId: claim.id,
      memo: `Instant claim settlement for ${provider.facilityName}`,
      createdAt: settledTimestamp,
    });

    // Balanced Entry 2: CREDIT Provider Payable / Direct Settlement
    memoryStore.ledger.push({
      id: `l-${Date.now()}-2`,
      transactionGroupId: txGroupId,
      accountType: "provider_payable",
      direction: "CREDIT",
      amountKobo: claim.walletPayoutKobo,
      referenceId: claim.id,
      memo: `NIP Transfer ref: ${nipResult.reference}`,
      createdAt: settledTimestamp,
    });

    // ── 4. Atomic State Update ──────────────────────────────────────────────────
    claim.status = "settled";
    claim.payoutReference = nipResult.reference;
    claim.settledAt = settledTimestamp;

    // Deduct remaining limit
    policy.usedCoverageKobo = (policy.usedCoverageKobo || 0) + claim.walletPayoutKobo;
    if ((policy as any).prepaidBalanceKobo !== undefined) {
      (policy as any).prepaidBalanceKobo = Math.max(0, (policy as any).prepaidBalanceKobo - claim.walletPayoutKobo);
    }

    return NextResponse.json({
      success: true,
      message: "Claim settled successfully via Instant NIP transfer.",
      receipt: {
        claimId: claim.id,
        payoutReference: nipResult.reference,
        settlementLatencySec: nipResult.settlementLatencySec,
        facilityName: provider.facilityName,
        totalAmountKobo: claim.totalAmountKobo,
        walletPayoutKobo: claim.walletPayoutKobo,
        patientCopayKobo: claim.patientCopayKobo,
        settledAt: settledTimestamp.toISOString(),
        doubleEntryTransactionId: txGroupId,
      },
    });
  } catch (error: any) {
    console.error("Claim authorize settlement error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
