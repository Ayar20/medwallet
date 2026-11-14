import { NextResponse } from "next/server";
import { memoryStore } from "@/lib/db/mock-data";
import { initiateNIPTransfer } from "@/lib/adapters/paystack";
import { sendOTP } from "@/lib/adapters/termii";

/**
 * GET /api/admin/refunds: List all queued and processed refund requests
 */
export async function GET() {
  try {
    const list = memoryStore.refundRequests.map((r) => {
      const user = memoryStore.users.find((u) => u.id === r.enrolleeId);
      const policy = memoryStore.policies.find((p) => p.id === r.policyId);
      return {
        ...r,
        enrolleeName: user?.fullName || "Unknown",
        enrolleePhone: user?.phone || "Unknown",
        enrolleeCode: policy?.enrolleeCode || "Unknown",
      };
    });

    return NextResponse.json({ success: true, count: list.length, refunds: list });
  } catch (err) {
    console.error("Admin refund list error:", err);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST /api/admin/refunds: Approve & Trigger NIP Payout
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { refundId, action } = body;

    if (!refundId) {
      return NextResponse.json({ success: false, message: "refundId is required" }, { status: 400 });
    }

    const refund = memoryStore.refundRequests.find((r) => r.id === refundId);
    if (!refund) {
      return NextResponse.json({ success: false, message: "Refund request not found" }, { status: 404 });
    }

    if (refund.status !== "QUEUED") {
      return NextResponse.json(
        { success: false, message: `Only QUEUED requests can be processed. Current status: ${refund.status}` },
        { status: 400 }
      );
    }

    if (action === "REJECT") {
      refund.status = "REJECTED";
      return NextResponse.json({ success: true, message: "Refund request rejected.", refund });
    }

    // 1. Trigger NIP Payout to Enrollee's verified account
    refund.status = "PROCESSING";
    const nipResult = await initiateNIPTransfer({
      accountNumber: refund.accountNumber,
      bankCode: refund.bankCode,
      amountKobo: refund.netPayoutKobo,
      narration: `MedWallet Beta Refund ${refund.id.slice(0, 8)}`,
    });

    const now = new Date();
    const txGroupId = `tg-refund-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

    // 2. Double-Entry Immutable Ledger Entries
    // Entry 1: DEBIT user_contribution (reduces liability of user's prepaid voucher balance)
    memoryStore.ledger.push({
      id: `l-ref-${Date.now()}-1`,
      transactionGroupId: txGroupId,
      accountType: "user_contribution",
      direction: "DEBIT",
      amountKobo: refund.requestedAmountKobo,
      referenceId: refund.id,
      memo: `Beta Clause 5 balance refund for enrollee ${refund.enrolleeId}`,
      createdAt: now,
    });

    // Entry 2: CREDIT refund_payable (payout from segregated beta settlement float)
    memoryStore.ledger.push({
      id: `l-ref-${Date.now()}-2`,
      transactionGroupId: txGroupId,
      accountType: "refund_payable",
      direction: "CREDIT",
      amountKobo: refund.netPayoutKobo,
      referenceId: refund.id,
      memo: `NIP Refund Transfer ref: ${nipResult.reference}`,
      createdAt: now,
    });

    // Entry 3: CREDIT tpa_admin_fee (covers standard NIBSS gateway transfer fee)
    if (refund.transferFeeKobo > 0) {
      memoryStore.ledger.push({
        id: `l-ref-${Date.now()}-3`,
        transactionGroupId: txGroupId,
        accountType: "tpa_admin_fee",
        direction: "CREDIT",
        amountKobo: refund.transferFeeKobo,
        referenceId: refund.id,
        memo: `NIBSS Interbank Gateway Fee`,
        createdAt: now,
      });
    }

    // 3. Update Policy Prepaid Balance
    const policy = memoryStore.policies.find((p) => p.id === refund.policyId);
    if (policy) {
      if ((policy as any).prepaidBalanceKobo !== undefined) {
        (policy as any).prepaidBalanceKobo = Math.max(
          0,
          (policy as any).prepaidBalanceKobo - refund.requestedAmountKobo
        );
      }
    }

    // 4. Update Refund Record
    refund.status = "COMPLETED";
    refund.nipReference = nipResult.reference;
    refund.processedAt = now;

    // 5. Dispatch Termii SMS Confirmation Receipt
    const user = memoryStore.users.find((u) => u.id === refund.enrolleeId);
    if (user?.phone) {
      try {
        await sendOTP(
          user.phone,
          `MedWallet Notice: ₦${(refund.netPayoutKobo / 100).toFixed(
            2
          )} unspent balance refund has been deposited to ${refund.bankName} (${refund.accountNumber.slice(-4)}). Ref: ${nipResult.reference}.`
        );
      } catch (err) {
        console.error("Failed to send refund notification SMS:", err);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Refund payout disbursed and ledger entries balanced successfully.",
      receipt: {
        refundId: refund.id,
        nipReference: nipResult.reference,
        netPayoutKobo: refund.netPayoutKobo,
        transferFeeKobo: refund.transferFeeKobo,
        processedAt: now.toISOString(),
        doubleEntryTransactionId: txGroupId,
      },
    });
  } catch (err) {
    console.error("Admin refund approval error:", err);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
