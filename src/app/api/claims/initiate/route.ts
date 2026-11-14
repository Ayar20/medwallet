import { NextResponse } from "next/server";
import { memoryStore } from "@/lib/db/mock-data";
import { calculateCopay } from "@/lib/utils/money";
import { generateClaimOTP } from "@/lib/utils/otp";
import { sendOTP } from "@/lib/adapters/termii";

export async function POST(request: Request) {
  try {
    const startTime = Date.now();
    const body = await request.json();
    const { policyId, providerId, tariffId } = body;

    if (!policyId || !providerId || !tariffId) {
      return NextResponse.json(
        { success: false, message: "Missing required fields: policyId, providerId, tariffId" },
        { status: 400 }
      );
    }

    const policy = memoryStore.policies.find((p) => p.id === policyId);
    if (!policy) {
      return NextResponse.json({ success: false, message: "Policy not found" }, { status: 404 });
    }

    if (policy.status !== "active") {
      return NextResponse.json(
        { success: false, message: `Policy is not active. Status: ${policy.status}` },
        { status: 400 }
      );
    }

    const provider = memoryStore.providers.find((p) => p.id === providerId);
    if (!provider) {
      return NextResponse.json({ success: false, message: "Provider facility not recognized" }, { status: 404 });
    }

    const tariff = memoryStore.tariffs.find((t) => t.id === tariffId);
    if (!tariff) {
      return NextResponse.json({ success: false, message: "Tariff bundle not recognized" }, { status: 404 });
    }

    // 1. Facility Type Compatibility Check
    if (
      tariff.eligibleFacilityTypes &&
      !tariff.eligibleFacilityTypes.includes(provider.facilityType)
    ) {
      const facilityTypeName = provider.facilityType === "pharmacy" ? "Community Pharmacies" : provider.facilityType;
      return NextResponse.json(
        {
          success: false,
          code: "FACILITY_TYPE_INELIGIBLE",
          message: `Clinical scope limitation: "${tariff.bundleName}" is accredited for Primary Clinics and Hospitals. ${provider.facilityName} is accredited for ${facilityTypeName}.`,
        },
        { status: 400 }
      );
    }

    // 2. Waiting Period Check: <2 weeks paid limits treatment to pharmacy/triage
    const consecutivePaid = policy.consecutiveWeeksPaid || 0;
    if (consecutivePaid < 2 && provider.facilityType === "primary_clinic") {
      return NextResponse.json(
        {
          success: false,
          code: "WAITING_PERIOD_UNMET",
          message:
            "Waiting period rule enforced: Enrollee has <2 paid weekly contributions. Eligible for Pharmacy & Telemedicine triage only.",
        },
        { status: 403 }
      );
    }

    // 3. Annual Coverage Limit Check
    const remainingKobo = policy.annualCoverageLimitKobo - (policy.usedCoverageKobo || 0);
    const { walletPayoutKobo, patientCopayKobo } = calculateCopay(tariff.fixedPriceKobo, tariff.copayPercent || 10);

    if (walletPayoutKobo > remainingKobo) {
      return NextResponse.json(
        {
          success: false,
          code: "LIMIT_EXCEEDED",
          message: `Claim wallet payout (₦${(walletPayoutKobo / 100).toFixed(2)}) exceeds remaining annual limit (₦${(remainingKobo / 100).toFixed(2)}).`,
        },
        { status: 400 }
      );
    }

    // 4. Module 2: Non-Pooled Prepaid Voucher Guardrail (PILOT_MODE=non_pooled_voucher)
    const pilotMode = process.env.PILOT_MODE || "non_pooled_voucher";
    if (pilotMode === "non_pooled_voucher") {
      const userPrepaidBalance = (policy as any).prepaidBalanceKobo ?? (policy.annualCoverageLimitKobo - (policy.usedCoverageKobo || 0));
      if (walletPayoutKobo > userPrepaidBalance) {
        return NextResponse.json(
          {
            success: false,
            code: "INSUFFICIENT_PREPAID_BALANCE",
            message: `Closed-Beta Pilot Compliance: Enrollee prepaid voucher balance (₦${(userPrepaidBalance / 100).toFixed(
              2
            )}) is insufficient to disburse 90% wallet share (₦${(walletPayoutKobo / 100).toFixed(
              2
            )}). Non-pooled regulations prohibit cross-user risk pooling or overdrafts.`,
          },
          { status: 403 }
        );
      }
    }

    // 5. Duplicate Claim Protection (7-day rule for identical tariff at same provider)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const duplicate = memoryStore.claims.find(
      (c) =>
        c.policyId === policyId &&
        c.tariffId === tariffId &&
        c.providerId === providerId &&
        new Date(c.createdAt) >= sevenDaysAgo &&
        c.status === "settled"
    );

    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          code: "DUPLICATE_CLAIM_FLAGGED",
          message: "Anti-fraud guardrail: Identical clinical tariff bundle was already settled for this enrollee within the last 7 days.",
        },
        { status: 409 }
      );
    }

    // 6. Generate 4-digit approval OTP & hash
    const { otp, hash } = generateClaimOTP();

    // Look up enrollee phone & dispatch SMS (resilient with fallback)
    const user = memoryStore.users.find((u) => u.id === policy.userId);
    if (user?.phone) {
      try {
        await sendOTP(user.phone, otp);
      } catch (smsErr) {
        console.warn("[Claims Engine] SMS dispatch warning, continuing with claim generation:", smsErr);
      }
    }

    // Create initiated claim
    const claimId = `c-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newClaim = {
      id: claimId,
      policyId,
      providerId,
      tariffId,
      totalAmountKobo: tariff.fixedPriceKobo,
      walletPayoutKobo,
      patientCopayKobo,
      status: "awaiting_otp" as const,
      otpCodeHash: hash,
      failedOtpAttempts: 0,
      payoutReference: null,
      settledAt: null,
      createdAt: new Date(),
    };

    memoryStore.claims.unshift(newClaim);

    const adjudicationDurationMs = Date.now() - startTime;

    // Return mock OTP during closed-beta pilot evaluation or test environments
    const isMockEnv =
      process.env.NODE_ENV !== "production" ||
      process.env.PILOT_MODE === "non_pooled_voucher" ||
      !process.env.TERMII_API_KEY ||
      process.env.TERMII_API_KEY.includes("mock");

    return NextResponse.json({
      success: true,
      message: "3-Second Adjudication successful. OTP generated & dispatched.",
      adjudicationDurationMs,
      claim: {
        id: newClaim.id,
        totalAmountKobo: newClaim.totalAmountKobo,
        walletPayoutKobo: newClaim.walletPayoutKobo,
        patientCopayKobo: newClaim.patientCopayKobo,
        status: newClaim.status,
        tariffName: tariff.bundleName,
        icd10: tariff.icd10Code,
        providerName: provider.facilityName,
        enrolleePhone: user?.phone,
        ...(isMockEnv ? { mockOtp: otp } : {}),
      },
    });
  } catch (error: any) {
    console.error("Adjudication initiate error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
