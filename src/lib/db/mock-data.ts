import {
  users,
  policies,
  dependents,
  providers,
  tariffs,
  claims,
  ledgerEntries,
  refundRequests,
  type User,
  type Policy,
  type Dependent,
  type Provider,
  type Tariff,
  type Claim,
  type LedgerEntry,
  type RefundRequest,
} from "./schema";
import { generateTOTPSecret } from "../utils/otp";

// Demo enums
export type PlanTier = "solo_500" | "family_1500" | "diaspora_usd";
export type PolicyStatus = "pending_activation" | "active" | "grace_period" | "suspended";

// In-Memory Seed State
export const SEED_USERS: User[] = [
  {
    id: "u1111111-1111-1111-1111-111111111111",
    fullName: "Adaeze Okonkwo",
    phone: "+2348012345678",
    ninHash: "NIN-HASH-7821****9021",
    ninVerified: true,
    role: "enrollee",
    totpSecret: "JBSWY3DPEHPK3PXP", // RFC standard seed string for predictable TOTP
    betaTosAcceptedAt: new Date("2024-01-01T00:00:00Z"),
    betaTosVersion: "v1.0-nov2026",
    createdAt: new Date("2024-01-01T00:00:00Z"),
  },
];

export const SEED_POLICIES: Policy[] = [
  {
    id: "p1111111-1111-1111-1111-111111111111",
    userId: "u1111111-1111-1111-1111-111111111111",
    enrolleeCode: "DWSA-884-921",
    planTier: "solo_500",
    status: "active",
    consecutiveWeeksPaid: 6,
    annualCoverageLimitKobo: 15000000, // ₦150,000.00
    usedCoverageKobo: 4750000,         // ₦47,500.00 used
    prepaidBalanceKobo: 10250000,       // ₦102,500.00 active prepaid voucher balance
    virtualNuban: "9920884921",
    virtualBankName: "MedWallet MFB (Providus)",
    nextDebitDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // Coming Friday
    createdAt: new Date("2024-01-01T00:00:00Z"),
  },
];

export const SEED_DEPENDENTS: Dependent[] = [
  {
    id: "d1111111-1111-1111-1111-111111111111",
    policyId: "p1111111-1111-1111-1111-111111111111",
    fullName: "Chukwuma Okonkwo",
    relationship: "child",
    phone: "+2348012345679",
    ninVerified: true,
    subLimitKobo: 5000000,
    createdAt: new Date("2024-01-15T00:00:00Z"),
  },
  {
    id: "d2222222-2222-2222-2222-222222222222",
    policyId: "p1111111-1111-1111-1111-111111111111",
    fullName: "Mama Ngozi Okonkwo",
    relationship: "parent",
    phone: "+2348098765432",
    ninVerified: true,
    subLimitKobo: 7500000,
    createdAt: new Date("2024-02-01T00:00:00Z"),
  },
];

export const SEED_PROVIDERS: Provider[] = [
  {
    id: "pr111111-1111-1111-1111-111111111111",
    facilityName: "Covenant Pharmacy & Wellness",
    facilityType: "pharmacy",
    facilityCode: "1234",
    state: "FCT Abuja",
    lga: "Abuja Municipal",
    address: "Plot 14 Aminu Kano Cres, Wuse II, Abuja",
    lat: "9.0765",
    lng: "7.4782",
    bankCode: "058", // GTBank
    accountNumber: "0123456789",
    isVerified: true,
    phone: "+2348021112233",
    createdAt: new Date(),
  },
  {
    id: "pr222222-2222-2222-2222-222222222222",
    facilityName: "MedPlus Pharmacy",
    facilityType: "pharmacy",
    facilityCode: "2345",
    state: "FCT Abuja",
    lga: "Garki",
    address: "Area 11 Shopping Center, Garki, Abuja",
    lat: "9.0345",
    lng: "7.4912",
    bankCode: "011", // First Bank
    accountNumber: "2019283746",
    isVerified: true,
    phone: "+2348032223344",
    createdAt: new Date(),
  },
  {
    id: "pr333333-3333-3333-3333-333333333333",
    facilityName: "Benue State Primary Healthcare Clinic",
    facilityType: "primary_clinic",
    facilityCode: "3456",
    state: "Benue",
    lga: "Makurdi",
    address: "Hospital Road, High-Level, Makurdi, Benue State",
    lat: "7.7322",
    lng: "8.5391",
    bankCode: "033", // UBA
    accountNumber: "1098765432",
    isVerified: true,
    phone: "+2348043334455",
    createdAt: new Date(),
  },
  {
    id: "pr444444-4444-4444-4444-444444444444",
    facilityName: "NovaCare Family Hospital",
    facilityType: "primary_clinic",
    facilityCode: "4567",
    state: "FCT Abuja",
    lga: "Maitama",
    address: "24 Rhine Street, Maitama, Abuja",
    lat: "9.0881",
    lng: "7.4944",
    bankCode: "057", // Zenith Bank
    accountNumber: "5049382716",
    isVerified: true,
    phone: "+2348054445566",
    createdAt: new Date(),
  },
  {
    id: "pr555555-5555-5555-5555-555555555555",
    facilityName: "MedLab Diagnostics & Scan",
    facilityType: "diagnostic_lab",
    facilityCode: "5678",
    state: "FCT Abuja",
    lga: "Karu",
    address: "Karu Urban Market Expressway, Karu, Abuja",
    lat: "9.0012",
    lng: "7.5689",
    bankCode: "214", // FCMB
    accountNumber: "3029182736",
    isVerified: true,
    phone: "+2348065556677",
    createdAt: new Date(),
  },
];

export const SEED_TARIFFS: Tariff[] = [
  {
    id: "t1111111-1111-1111-1111-111111111111",
    icd10Code: "B54",
    bundleName: "Uncomplicated Malaria RDT + ACT Drugs",
    category: "Infectious Diseases",
    fixedPriceKobo: 350000, // ₦3,500.00
    copayPercent: 10,
    eligibleFacilityTypes: ["pharmacy", "primary_clinic"],
    createdAt: new Date(),
  },
  {
    id: "t2222222-2222-2222-2222-222222222222",
    icd10Code: "J06.9",
    bundleName: "Upper Respiratory Tract Infection Bundle",
    category: "Pulmonology",
    fixedPriceKobo: 250000, // ₦2,500.00
    copayPercent: 10,
    eligibleFacilityTypes: ["pharmacy", "primary_clinic"],
    createdAt: new Date(),
  },
  {
    id: "t3333333-3333-3333-3333-333333333333",
    icd10Code: "K30",
    bundleName: "Dyspepsia / Acid Peptic Relief Bundle",
    category: "Gastroenterology",
    fixedPriceKobo: 200000, // ₦2,000.00
    copayPercent: 10,
    eligibleFacilityTypes: ["pharmacy"],
    createdAt: new Date(),
  },
  {
    id: "t4444444-4444-4444-4444-444444444444",
    icd10Code: "A09",
    bundleName: "Acute Diarrhoea ORS + Zinc Replenishment",
    category: "Pediatrics & GI",
    fixedPriceKobo: 180000, // ₦1,800.00
    copayPercent: 10,
    eligibleFacilityTypes: ["pharmacy", "primary_clinic"],
    createdAt: new Date(),
  },
  {
    id: "t5555555-5555-5555-5555-555555555555",
    icd10Code: "Z00.0",
    bundleName: "Primary Care GP Consultation + Vitals",
    category: "General Medicine",
    fixedPriceKobo: 450000, // ₦4,500.00
    copayPercent: 10,
    eligibleFacilityTypes: ["primary_clinic"],
    createdAt: new Date(),
  },
  {
    id: "t6666666-6666-6666-6666-666666666666",
    icd10Code: "J18.9",
    bundleName: "Community-Acquired Pneumonia Care",
    category: "Pulmonology",
    fixedPriceKobo: 850000, // ₦8,500.00
    copayPercent: 10,
    eligibleFacilityTypes: ["primary_clinic"],
    createdAt: new Date(),
  },
  {
    id: "t7777777-7777-7777-7777-777777777777",
    icd10Code: "O80",
    bundleName: "Normal Delivery Antenatal & Delivery Bundle",
    category: "Maternal Health",
    fixedPriceKobo: 1200000, // ₦12,000.00
    copayPercent: 10,
    eligibleFacilityTypes: ["primary_clinic"],
    createdAt: new Date(),
  },
  {
    id: "t8888888-8888-8888-8888-888888888888",
    icd10Code: "Z23",
    bundleName: "Childhood Immunisation & Vitamin A",
    category: "Immunisation",
    fixedPriceKobo: 320000, // ₦3,200.00
    copayPercent: 10,
    eligibleFacilityTypes: ["pharmacy", "primary_clinic"],
    createdAt: new Date(),
  },
];

export const SEED_CLAIMS: (Claim & { failedOtpAttempts?: number })[] = [
  {
    id: "c1111111-1111-1111-1111-111111111111",
    policyId: "p1111111-1111-1111-1111-111111111111",
    providerId: "pr111111-1111-1111-1111-111111111111",
    tariffId: "t1111111-1111-1111-1111-111111111111",
    totalAmountKobo: 350000,
    walletPayoutKobo: 315000,
    patientCopayKobo: 35000,
    status: "settled",
    otpCodeHash: "mocked-hash-1",
    failedOtpAttempts: 0,
    payoutReference: "NIP-SETTLED-001",
    settledAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
  },
  {
    id: "c2222222-2222-2222-2222-222222222222",
    policyId: "p1111111-1111-1111-1111-111111111111",
    providerId: "pr222222-2222-2222-2222-222222222222",
    tariffId: "t2222222-2222-2222-2222-222222222222",
    totalAmountKobo: 250000,
    walletPayoutKobo: 225000,
    patientCopayKobo: 25000,
    status: "settled",
    otpCodeHash: "mocked-hash-2",
    failedOtpAttempts: 0,
    payoutReference: "NIP-SETTLED-002",
    settledAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  },
];

export const SEED_LEDGER: LedgerEntry[] = [
  // Claim 1 Balanced Ledger
  {
    id: "l1111111-1111-1111-1111-111111111111",
    transactionGroupId: "tg111111-1111-1111-1111-111111111111",
    accountType: "pooled_claims_float",
    direction: "DEBIT",
    amountKobo: 315000,
    referenceId: "c1111111-1111-1111-1111-111111111111",
    memo: "Instant claim payout - Malaria RDT bundle",
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
  },
  {
    id: "l2222222-2222-2222-2222-222222222222",
    transactionGroupId: "tg111111-1111-1111-1111-111111111111",
    accountType: "provider_payable",
    direction: "CREDIT",
    amountKobo: 315000,
    referenceId: "c1111111-1111-1111-1111-111111111111",
    memo: "Provider settlement payout via NIP",
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
  },
];

/**
 * Universal in-memory repository store providing offline/local development safety
 */
class MemoryStore {
  users = [...SEED_USERS];
  policies = [...SEED_POLICIES];
  dependents = [...SEED_DEPENDENTS];
  providers = [...SEED_PROVIDERS];
  tariffs = [...SEED_TARIFFS];
  claims = [...SEED_CLAIMS];
  ledger = [...SEED_LEDGER];
  refundRequests: RefundRequest[] = [];

  findUserByPhone(phone: string) {
    return this.users.find((u) => u.phone === phone);
  }

  findPolicyByUserId(userId: string) {
    return this.policies.find((p) => p.userId === userId);
  }

  findPolicyByCodeOrPhone(query: string) {
    const q = query.trim().toUpperCase();
    const policy = this.policies.find((p) => p.enrolleeCode === q);
    if (policy) return { policy, user: this.users.find((u) => u.id === policy.userId) };

    const user = this.users.find((u) => u.phone.includes(query.trim()));
    if (user) {
      const pol = this.policies.find((p) => p.userId === user.id);
      return pol ? { policy: pol, user } : null;
    }
    return null;
  }

  findProviderByCode(code: string) {
    return this.providers.find((pr) => pr.facilityCode === code);
  }
}

export const memoryStore = new MemoryStore();
