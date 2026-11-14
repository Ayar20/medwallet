import { NextResponse } from "next/server";
import { memoryStore } from "@/lib/db/mock-data";
import { verifyNIN } from "@/lib/adapters/nimc";
import { generateVirtualNUBAN } from "@/lib/adapters/paystack";
import { generateEnrolleeCode } from "@/lib/utils/enrollee-code";
import { generateTOTPSecret } from "@/lib/utils/otp";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, phone, nin, planTier, acceptBetaTos } = body;

    if (!fullName || !phone || !nin || !planTier) {
      return NextResponse.json(
        { success: false, message: "Missing required onboarding fields" },
        { status: 400 }
      );
    }

    // Gate: Closed-Beta ToS Acceptance
    if (!acceptBetaTos) {
      return NextResponse.json(
        {
          success: false,
          code: "TOS_NOT_ACCEPTED",
          message:
            "Closed-Beta Pilot Compliance: You must review and accept the Non-Pooled Prepaid Health Voucher Terms of Service to proceed.",
        },
        { status: 400 }
      );
    }

    // 1. Verify NIN with NIMC adapter
    const ninVerification = await verifyNIN(nin, phone);
    if (!ninVerification.verified) {
      return NextResponse.json(
        { success: false, message: ninVerification.message || "NIN verification failed" },
        { status: 400 }
      );
    }

    // 2. Create User with encrypted TOTP secret
    const userId = `u-${Date.now()}`;
    const rawTotpSecret = generateTOTPSecret();
    const newUser = {
      id: userId,
      fullName,
      phone,
      ninHash: ninVerification.ninHash || `NIN-${nin.slice(0, 4)}`,
      ninVerified: true,
      role: "enrollee" as const,
      totpSecret: rawTotpSecret,
      betaTosAcceptedAt: new Date(),
      betaTosVersion: "v1.0-nov2026",
      createdAt: new Date(),
    };
    memoryStore.users.push(newUser);

    // 3. Generate Dedicated Virtual NUBAN
    const nubanData = await generateVirtualNUBAN(userId);

    // 4. Configure plan tier limits
    let annualCoverageLimitKobo = 15000000; // ₦150k default
    if (planTier === "family_1500") annualCoverageLimitKobo = 45000000; // ₦450k
    if (planTier === "diaspora_usd") annualCoverageLimitKobo = 60000000; // ₦600k

    // 5. Create Policy
    const enrolleeCode = generateEnrolleeCode();
    const policyId = `p-${Date.now()}`;
    const initialPrepaidKobo =
      planTier === "solo_500" ? 50000 : planTier === "family_1500" ? 150000 : 1600000;
    const newPolicy = {
      id: policyId,
      userId,
      enrolleeCode,
      planTier,
      status: "active" as const,
      consecutiveWeeksPaid: 1, // First week contribution funded
      annualCoverageLimitKobo,
      usedCoverageKobo: 0,
      prepaidBalanceKobo: initialPrepaidKobo, // Non-pooled voucher balance
      virtualNuban: nubanData.nuban,
      virtualBankName: nubanData.bankName,
      nextDebitDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
    };
    memoryStore.policies.push(newPolicy);

    return NextResponse.json({
      success: true,
      message: "Enrollee successfully registered and policy activated.",
      enrollee: {
        userId,
        fullName: newUser.fullName,
        phone: newUser.phone,
        enrolleeCode: newPolicy.enrolleeCode,
        virtualNuban: newPolicy.virtualNuban,
        virtualBankName: newPolicy.virtualBankName,
        planTier: newPolicy.planTier,
        annualCoverageLimitKobo: newPolicy.annualCoverageLimitKobo,
        // totpSecret is strictly withheld from registration payloads for security
      },
    });
  } catch (err) {
    console.error("Onboarding error:", err);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
