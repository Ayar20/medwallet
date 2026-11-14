import { NextResponse } from "next/server";
import { memoryStore } from "@/lib/db/mock-data";
import { generateClaimOTP, verifyClaimOTP } from "@/lib/utils/otp";
import { sendOTP } from "@/lib/adapters/termii";

const STANDARD_TRANSFER_FEE_KOBO = 5375; // ₦53.75 standard NIBSS interbank fee

/**
 * GET /api/wallet/refund: Fetch refundable balance and active locks
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const enrolleeId = searchParams.get("enrolleeId");

    const policy = memoryStore.policies.find((p) => (enrolleeId ? p.userId === enrolleeId : true));
    if (!policy) {
      return NextResponse.json({ success: false, message: "Policy not found" }, { status: 404 });
    }

    const user = memoryStore.users.find((u) => u.id === policy.userId);

    // Active/Pending locks: Check if any claim was initiated in the last 10 minutes
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const pendingClaims = memoryStore.claims.filter(
      (c) => c.policyId === policy.id && c.status === "awaiting_otp" && new Date(c.createdAt) >= tenMinutesAgo
    );

    const lockedKobo = pendingClaims.reduce((sum, c) => sum + c.walletPayoutKobo, 0);
    const rawBalanceKobo = (policy as any).prepaidBalanceKobo ?? 10250000;
    const availableUnsettledKobo = Math.max(0, rawBalanceKobo - lockedKobo);
    const maxRefundableKobo = Math.max(0, availableUnsettledKobo - STANDARD_TRANSFER_FEE_KOBO);

    return NextResponse.json({
      success: true,
      enrolleeId: user?.id,
      fullName: user?.fullName,
      phone: user?.phone,
      policyId: policy.id,
      rawBalanceKobo,
      lockedKobo,
      transferFeeKobo: STANDARD_TRANSFER_FEE_KOBO,
      maxRefundableKobo,
      hasPendingClaimLock: lockedKobo > 0,
      activeRefunds: memoryStore.refundRequests.filter((r) => r.enrolleeId === user?.id),
    });
  } catch (err) {
    console.error("Refund info error:", err);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST /api/wallet/refund: Step 1 (Trigger OTP) or Step 2 (Submit Queued Request)
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, enrolleeId, amountKobo, bankCode, bankName, accountNumber, accountName, otpCode, requestId } = body;

    const user = memoryStore.users.find((u) => u.id === enrolleeId);
    if (!user) {
      return NextResponse.json({ success: false, message: "Enrollee not found" }, { status: 404 });
    }

    const policy = memoryStore.policies.find((p) => p.userId === enrolleeId);
    if (!policy) {
      return NextResponse.json({ success: false, message: "Policy not found" }, { status: 404 });
    }

    // ACTION: REQUEST_OTP
    if (action === "REQUEST_OTP") {
      if (!amountKobo || !bankCode || !accountNumber || !accountName) {
        return NextResponse.json(
          { success: false, message: "Missing required bank details or refund amount" },
          { status: 400 }
        );
      }

      // Lockout check
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
      const pendingClaims = memoryStore.claims.filter(
        (c) => c.policyId === policy.id && c.status === "awaiting_otp" && new Date(c.createdAt) >= tenMinutesAgo
      );
      const lockedKobo = pendingClaims.reduce((sum, c) => sum + c.walletPayoutKobo, 0);
      const rawBalanceKobo = (policy as any).prepaidBalanceKobo ?? 10250000;
      const maxAllowed = Math.max(0, rawBalanceKobo - lockedKobo - STANDARD_TRANSFER_FEE_KOBO);

      if (amountKobo > maxAllowed) {
        return NextResponse.json(
          {
            success: false,
            message: `Requested amount exceeds max refundable balance of ₦${(maxAllowed / 100).toFixed(2)}.`,
          },
          { status: 400 }
        );
      }

      const { otp, hash } = generateClaimOTP();
      const newRequestId = `ref-req-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

      const newRefund: any = {
        id: newRequestId,
        enrolleeId: user.id,
        policyId: policy.id,
        requestedAmountKobo: amountKobo,
        transferFeeKobo: STANDARD_TRANSFER_FEE_KOBO,
        netPayoutKobo: amountKobo - STANDARD_TRANSFER_FEE_KOBO,
        bankCode,
        bankName,
        accountNumber,
        accountName,
        status: "PENDING_OTP",
        nipReference: null,
        otpCodeHash: hash,
        processedAt: null,
        createdAt: new Date(),
      };

      memoryStore.refundRequests.unshift(newRefund);

      await sendOTP(user.phone, otp);

      return NextResponse.json({
        success: true,
        message: "Refund authorization OTP dispatched via SMS.",
        requestId: newRequestId,
        phone: user.phone,
        ...(process.env.NODE_ENV !== "production" ? { mockOtp: otp } : {}),
      });
    }

    // ACTION: CONFIRM_OTP
    if (action === "CONFIRM_OTP") {
      if (!requestId || !otpCode) {
        return NextResponse.json(
          { success: false, message: "requestId and otpCode are required" },
          { status: 400 }
        );
      }

      const refundReq = memoryStore.refundRequests.find((r) => r.id === requestId);
      if (!refundReq) {
        return NextResponse.json({ success: false, message: "Refund request not found" }, { status: 404 });
      }

      if (refundReq.status !== "PENDING_OTP") {
        return NextResponse.json(
          { success: false, message: `Request is already in status: ${refundReq.status}` },
          { status: 400 }
        );
      }

      // Verify OTP
      if (!refundReq.otpCodeHash || !verifyClaimOTP(otpCode, refundReq.otpCodeHash)) {
        return NextResponse.json(
          { success: false, code: "INVALID_OTP", message: "Invalid authorization code" },
          { status: 401 }
        );
      }

      // Queue the refund request for processing
      refundReq.status = "QUEUED";

      return NextResponse.json({
        success: true,
        message: "Refund request queued successfully. Settlement will disburse within 3 business days pursuant to Clause 5.",
        refund: refundReq,
      });
    }

    return NextResponse.json({ success: false, message: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("Refund submit error:", err);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
