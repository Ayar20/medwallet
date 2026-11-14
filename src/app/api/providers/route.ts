import { NextResponse } from "next/server";
import { memoryStore } from "@/lib/db/mock-data";
import { resolveBankAccount } from "@/lib/adapters/paystack";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQ = searchParams.get("q") || "";
  const rawType = searchParams.get("type") || "all";

  // Sanitize and cap length to prevent unbounded regex/DoS attacks
  const q = rawQ.slice(0, 50).trim();
  const allowedTypes = ["all", "pharmacy", "primary_clinic", "diagnostic_lab"];
  const type = allowedTypes.includes(rawType) ? rawType : "all";

  let list = memoryStore.providers;

  if (type !== "all") {
    list = list.filter((p) => p.facilityType === type);
  }

  if (q) {
    const query = q.toLowerCase();
    list = list.filter(
      (p) =>
        p.facilityName.toLowerCase().includes(query) ||
        p.lga.toLowerCase().includes(query) ||
        p.state.toLowerCase().includes(query) ||
        p.facilityCode.includes(query)
    );
  }

  // Cap max returned facilities per query
  list = list.slice(0, 100);

  return NextResponse.json({
    success: true,
    count: list.length,
    providers: list,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      facilityName,
      facilityType,
      state,
      lga,
      address,
      phone,
      bankCode,
      accountNumber,
      lat = "9.0765",
      lng = "7.4782",
    } = body;

    if (!facilityName || !facilityType || !state || !lga || !address || !phone || !bankCode || !accountNumber) {
      return NextResponse.json(
        {
          success: false,
          message: "All fields are required: facilityName, facilityType, state, lga, address, phone, bankCode, accountNumber",
        },
        { status: 400 }
      );
    }

    if (!["pharmacy", "primary_clinic", "diagnostic_lab"].includes(facilityType)) {
      return NextResponse.json(
        { success: false, message: "Invalid facility type. Must be pharmacy, primary_clinic, or diagnostic_lab" },
        { status: 400 }
      );
    }

    if (!/^\d{10}$/.test(accountNumber)) {
      return NextResponse.json(
        { success: false, message: "Account number (NUBAN) must be exactly 10 digits" },
        { status: 400 }
      );
    }

    // 1. Resolve Bank Account via Paystack Name Enquiry
    let verifiedAccountName = "Accredited Facility";
    try {
      const resolution = await resolveBankAccount({ accountNumber, bankCode });
      verifiedAccountName = resolution.accountName;
    } catch (bankErr) {
      console.warn("Bank resolution notice during provider onboarding:", bankErr);
    }

    // 2. Generate a unique 4-digit facility terminal code
    let facilityCode = "";
    let attempts = 0;
    while (!facilityCode || attempts < 100) {
      attempts++;
      const candidate = Math.floor(1000 + Math.random() * 9000).toString();
      if (!memoryStore.providers.some((p) => p.facilityCode === candidate)) {
        facilityCode = candidate;
        break;
      }
    }
    if (!facilityCode) {
      facilityCode = (memoryStore.providers.length + 1001).toString();
    }

    // 3. Create and persist new Provider record
    const newProvider = {
      id: `pr-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      facilityName,
      facilityType: facilityType as "pharmacy" | "primary_clinic" | "diagnostic_lab",
      facilityCode,
      state,
      lga,
      address,
      lat: String(lat),
      lng: String(lng),
      bankCode,
      accountNumber,
      isVerified: true,
      phone,
      accountName: verifiedAccountName,
      createdAt: new Date(),
    };

    memoryStore.providers.unshift(newProvider as any);

    return NextResponse.json({
      success: true,
      message: `${facilityName} has been successfully accredited and onboarded.`,
      provider: newProvider,
      credentials: {
        facilityCode: newProvider.facilityCode,
        defaultPin: "9921",
        terminalUrl: "/provider/terminal",
      },
    });
  } catch (error: any) {
    console.error("Provider onboarding error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
