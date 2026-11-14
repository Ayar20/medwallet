import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { memoryStore } from "@/lib/db/mock-data";

interface LoginRequestBody {
  role: "enrollee" | "care_giver" | "admin";
  identifier?: string;
  pin?: string;
}

export async function POST(req: Request) {
  try {
    const body: LoginRequestBody = await req.json();
    const { role, identifier, pin } = body;

    if (!role || !["enrollee", "care_giver", "admin"].includes(role)) {
      return NextResponse.json(
        { success: false, message: "Invalid role specified." },
        { status: 400 }
      );
    }

    let sessionData: any = null;

    if (role === "enrollee") {
      // Demo Enrollee: Adaeze Okonkwo
      sessionData = {
        userId: "u1111111-1111-1111-1111-111111111111",
        fullName: "Adaeze Okonkwo",
        role: "enrollee",
        phone: identifier || "+2348012345678",
        enrolleeCode: "DWSA-884-921",
        planTier: "solo_500",
        homeUrl: "/dashboard",
      };
    } else if (role === "care_giver") {
      // Look up provider by 4-digit facilityCode or provider ID
      const provider = memoryStore.providers.find(
        (p) => p.facilityCode === identifier || p.id === identifier
      ) || (identifier === "3456" ? memoryStore.providers[1] : memoryStore.providers[0]);

      sessionData = {
        userId: `u-${provider?.id || "caregiver"}`,
        fullName: `${provider?.facilityName || "Accredited Provider"} Staff`,
        role: "care_giver",
        facilityCode: provider?.facilityCode || identifier || "1234",
        facilityName: provider?.facilityName || "Accredited Facility",
        providerId: provider?.id || "pr111111-1111-1111-1111-111111111111",
        homeUrl: "/provider/terminal",
      };
    } else if (role === "admin") {
      // Demo Admin: Software Owner / TPA Lead
      sessionData = {
        userId: "u3333333-3333-3333-3333-333333333333",
        fullName: "Dr. K. Bello (Software Owner)",
        email: identifier || "admin@medwallet.ng",
        role: "admin",
        homeUrl: "/admin/refunds",
      };
    }

    const cookieStore = await cookies();

    // 7-day session cookie
    cookieStore.set("medwallet_role", role, {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    cookieStore.set("medwallet_session", JSON.stringify(sessionData), {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json({
      success: true,
      user: sessionData,
      redirect: sessionData.homeUrl,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Authentication error" },
      { status: 500 }
    );
  }
}
