import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as dotenv from "dotenv";
import * as crypto from "crypto";
import * as schema from "./schema";
import { SEED_TARIFFS, SEED_PROVIDERS, SEED_USERS, SEED_POLICIES } from "./mock-data";

dotenv.config({ path: ".env.local" });
dotenv.config();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const sql = neon(connectionString);
const db = drizzle(sql, { schema });

function toDeterministicUuid(id: string): string {
  const hash = crypto.createHash("md5").update(id).digest("hex");
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

async function seed() {
  console.log("Seeding baseline data into Neon PostgreSQL...");

  // 1. Seed clinical tariffs
  for (const tariff of SEED_TARIFFS) {
    await db
      .insert(schema.tariffs)
      .values({
        id: toDeterministicUuid(tariff.id),
        icd10Code: tariff.icd10Code,
        bundleName: tariff.bundleName,
        category: tariff.category,
        fixedPriceKobo: tariff.fixedPriceKobo,
        copayPercent: tariff.copayPercent ?? 10,
        eligibleFacilityTypes: tariff.eligibleFacilityTypes,
        createdAt: tariff.createdAt ?? new Date(),
      })
      .onConflictDoNothing();
  }
  console.log(`✓ Inserted ${SEED_TARIFFS.length} clinical tariffs.`);

  // 2. Seed demo providers
  for (const provider of SEED_PROVIDERS) {
    await db
      .insert(schema.providers)
      .values({
        id: toDeterministicUuid(provider.id),
        facilityName: provider.facilityName,
        facilityType: provider.facilityType as any,
        facilityCode: provider.facilityCode,
        state: provider.state,
        lga: provider.lga,
        address: provider.address,
        lat: provider.lat,
        lng: provider.lng,
        bankCode: provider.bankCode,
        accountNumber: provider.accountNumber,
        isVerified: provider.isVerified ?? true,
        phone: provider.phone,
        createdAt: provider.createdAt ?? new Date(),
      })
      .onConflictDoNothing();
  }
  console.log(`✓ Inserted ${SEED_PROVIDERS.length} demo providers.`);

  // 3. Seed demo users
  for (const user of SEED_USERS) {
    await db
      .insert(schema.users)
      .values({
        id: toDeterministicUuid(user.id),
        phone: user.phone,
        fullName: user.fullName,
        ninHash: user.ninHash,
        ninVerified: user.ninVerified,
        role: "enrollee",
        betaTosAcceptedAt: user.betaTosAcceptedAt ?? new Date(),
        betaTosVersion: user.betaTosVersion ?? "v1.0-nov2026",
      } as any)
      .onConflictDoNothing();
  }
  console.log(`✓ Inserted ${SEED_USERS.length} demo users.`);

  // 4. Seed demo policies
  for (const policy of SEED_POLICIES) {
    await db
      .insert(schema.policies)
      .values({
        id: toDeterministicUuid(policy.id),
        userId: toDeterministicUuid(policy.userId),
        enrolleeCode: policy.enrolleeCode,
        planTier: policy.planTier as any,
        status: policy.status as any,
        consecutiveWeeksPaid: policy.consecutiveWeeksPaid,
        annualCoverageLimitKobo: policy.annualCoverageLimitKobo,
        usedCoverageKobo: policy.usedCoverageKobo,
        prepaidBalanceKobo: policy.prepaidBalanceKobo ?? 10250000,
        virtualNuban: policy.virtualNuban,
        virtualBankName: policy.virtualBankName,
        nextDebitDate: policy.nextDebitDate,
        createdAt: policy.createdAt ?? new Date(),
      } as any)
      .onConflictDoNothing();
  }
  console.log(`✓ Inserted ${SEED_POLICIES.length} demo policies.`);

  console.log("Seeding completed successfully.");
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
