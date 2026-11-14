import { NextResponse } from "next/server";
import { memoryStore } from "@/lib/db/mock-data";

export async function GET() {
  // Returns demo default user & policy for rapid enrollee dashboard loading
  const policy = memoryStore.policies[0];
  const user = memoryStore.users[0];
  const dependentsList = memoryStore.dependents.filter((d) => d.policyId === policy.id);
  const recentClaims = memoryStore.claims
    .filter((c) => c.policyId === policy.id)
    .slice(0, 5)
    .map((c) => {
      const provider = memoryStore.providers.find((p) => p.id === c.providerId);
      const tariff = memoryStore.tariffs.find((t) => t.id === c.tariffId);
      return {
        ...c,
        facilityName: provider?.facilityName || "Healthcare Provider",
        bundleName: tariff?.bundleName || "Clinical Bundle",
      };
    });

  // Strip sensitive credentials before returning to client PWA
  const safeUser = user
    ? {
        id: user.id,
        fullName: user.fullName,
        phone: user.phone,
        ninVerified: user.ninVerified,
        role: user.role,
        // Only surface TOTP secret in development mode for initial card pairing
        ...(process.env.NODE_ENV !== "production" ? { totpSecret: user.totpSecret } : {}),
      }
    : null;

  return NextResponse.json({
    success: true,
    user: safeUser,
    policy,
    dependents: dependentsList,
    recentClaims,
  });
}
