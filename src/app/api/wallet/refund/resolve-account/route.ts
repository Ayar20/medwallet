import { NextResponse } from "next/server";
import { memoryStore } from "@/lib/db/mock-data";
import { resolveBankAccount } from "@/lib/adapters/paystack";

export async function POST(request: Request) {
  try {
    const { accountNumber, bankCode, enrolleeId } = await request.json();

    if (!accountNumber || !bankCode || !enrolleeId) {
      return NextResponse.json(
        { success: false, message: "Missing required fields: accountNumber, bankCode, enrolleeId" },
        { status: 400 }
      );
    }

    if (!/^\d{10}$/.test(accountNumber)) {
      return NextResponse.json(
        { success: false, message: "NUBAN must be exactly 10 digits" },
        { status: 400 }
      );
    }

    const user = memoryStore.users.find((u) => u.id === enrolleeId);
    if (!user) {
      return NextResponse.json({ success: false, message: "Enrollee not found" }, { status: 404 });
    }

    // Call Name Enquiry API
    const resolution = await resolveBankAccount({ accountNumber, bankCode });

    // Enforce Name Match Check
    // Compare normalized tokens
    const userTokens = user.fullName.toLowerCase().replace(/[^a-z ]/g, "").split(/\s+/).filter(Boolean);
    const acctTokens = resolution.accountName.toLowerCase().replace(/[^a-z ]/g, "").split(/\s+/).filter(Boolean);

    // At least one prominent name token must match (e.g. surname or firstname)
    const hasNameMatch = userTokens.some((token) => acctTokens.includes(token));

    return NextResponse.json({
      success: true,
      accountName: resolution.accountName,
      accountNumber: resolution.accountNumber,
      bankCode: resolution.bankCode,
      nameMatched: hasNameMatch,
      registeredName: user.fullName,
      message: hasNameMatch
        ? "Account verified and name match confirmed."
        : "Warning: Account name does not match the registered enrollee name. Refunds can only be disbursed to the registered enrollee pursuant to Clause 5.",
    });
  } catch (error) {
    console.error("Resolve account error:", error);
    return NextResponse.json({ success: false, message: "Failed to resolve bank account" }, { status: 500 });
  }
}
