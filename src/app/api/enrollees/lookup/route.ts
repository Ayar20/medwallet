import { NextResponse } from "next/server";
import { memoryStore } from "@/lib/db/mock-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json(
      { success: false, message: "Query parameter 'q' (phone or Enrollee ID) is required" },
      { status: 400 }
    );
  }

  const result = memoryStore.findPolicyByCodeOrPhone(query);

  if (!result) {
    return NextResponse.json(
      { success: false, message: "No active enrollee record found with the provided details" },
      { status: 404 }
    );
  }

  const { policy, user } = result;

  // Determine eligibility / waiting periods
  const isWaitingPeriodMet = (policy.consecutiveWeeksPaid || 0) >= 2;
  const remainingCoverageKobo = Math.max(0, policy.annualCoverageLimitKobo - (policy.usedCoverageKobo || 0));

  return NextResponse.json({
    success: true,
    patient: {
      id: user?.id,
      fullName: user?.fullName,
      phone: user?.phone,
      ninVerified: user?.ninVerified,
      enrolleeCode: policy.enrolleeCode,
      policyId: policy.id,
      planTier: policy.planTier,
      status: policy.status,
      consecutiveWeeksPaid: policy.consecutiveWeeksPaid,
      annualCoverageLimitKobo: policy.annualCoverageLimitKobo,
      usedCoverageKobo: policy.usedCoverageKobo,
      remainingCoverageKobo,
      isWaitingPeriodMet,
      eligibleCareLevel: isWaitingPeriodMet
        ? "Full Primary Clinic & In-Patient Access"
        : "Pharmacy & Telemedicine Triage Only (Waiting Period: <2 paid weeks)",
    },
  });
}
