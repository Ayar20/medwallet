import {
  pgTable,
  text,
  integer,
  bigint,
  boolean,
  timestamp,
  uniqueIndex,
  index,
  pgEnum,
  uuid,
} from "drizzle-orm/pg-core";

// ─── Enums ────────────────────────────────────────────────────────────────────

export const userRoleEnum = pgEnum("user_role", [
  "enrollee",
  "provider_staff",
  "admin",
]);

export const planTierEnum = pgEnum("plan_tier", [
  "solo_500",
  "family_1500",
  "diaspora_usd",
]);

export const policyStatusEnum = pgEnum("policy_status", [
  "pending_activation",
  "active",
  "grace_period",
  "suspended",
]);

export const facilityTypeEnum = pgEnum("facility_type", [
  "pharmacy",
  "primary_clinic",
  "diagnostic_lab",
]);

export const claimStatusEnum = pgEnum("claim_status", [
  "awaiting_otp",
  "authorized",
  "settled",
  "rejected",
  "flagged",
]);

export const accountTypeEnum = pgEnum("account_type", [
  "user_contribution",
  "pooled_claims_float",
  "provider_payable",
  "tpa_admin_fee",
  "refund_payable",
]);

export const refundStatusEnum = pgEnum("refund_status", [
  "PENDING_OTP",
  "QUEUED",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
  "REJECTED",
]);

export const directionEnum = pgEnum("direction", ["CREDIT", "DEBIT"]);

// ─── Users ────────────────────────────────────────────────────────────────────

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(), // E.164 +234
    ninHash: text("nin_hash"),
    ninVerified: boolean("nin_verified").default(false),
    role: userRoleEnum("role").notNull().default("enrollee"),
    totpSecret: text("totp_secret"), // base32, store encrypted in prod
    betaTosAcceptedAt: timestamp("beta_tos_accepted_at"),
    betaTosVersion: text("beta_tos_version"), // e.g. "v1.0-nov2026"
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("users_phone_idx").on(t.phone)]
);

// ─── Policies ─────────────────────────────────────────────────────────────────

export const policies = pgTable(
  "policies",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    enrolleeCode: text("enrollee_code").notNull(), // e.g. DWSA-884-921
    planTier: planTierEnum("plan_tier").notNull(),
    status: policyStatusEnum("status").notNull().default("pending_activation"),
    consecutiveWeeksPaid: integer("consecutive_weeks_paid").default(0),
    annualCoverageLimitKobo: bigint("annual_coverage_limit_kobo", {
      mode: "number",
    }).notNull(),
    usedCoverageKobo: bigint("used_coverage_kobo", { mode: "number" }).default(
      0
    ),
    prepaidBalanceKobo: bigint("prepaid_balance_kobo", { mode: "number" }).default(
      0
    ),
    virtualNuban: text("virtual_nuban"),
    virtualBankName: text("virtual_bank_name"),
    nextDebitDate: timestamp("next_debit_date"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("policies_enrollee_code_idx").on(t.enrolleeCode),
    index("policies_user_id_idx").on(t.userId),
  ]
);

// ─── Dependents ───────────────────────────────────────────────────────────────

export const dependents = pgTable("dependents", {
  id: uuid("id").defaultRandom().primaryKey(),
  policyId: uuid("policy_id")
    .notNull()
    .references(() => policies.id),
  fullName: text("full_name").notNull(),
  relationship: text("relationship").notNull(), // spouse | child | parent
  phone: text("phone"),
  ninVerified: boolean("nin_verified").default(false),
  subLimitKobo: bigint("sub_limit_kobo", { mode: "number" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Providers ────────────────────────────────────────────────────────────────

export const providers = pgTable(
  "providers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    facilityName: text("facility_name").notNull(),
    facilityType: facilityTypeEnum("facility_type").notNull(),
    facilityCode: text("facility_code").notNull(), // 4-digit quick check-in
    state: text("state").notNull(),
    lga: text("lga").notNull(),
    address: text("address").notNull(),
    lat: text("lat"),
    lng: text("lng"),
    bankCode: text("bank_code"),
    accountNumber: text("account_number"),
    isVerified: boolean("is_verified").default(false),
    phone: text("phone"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("providers_facility_code_idx").on(t.facilityCode),
    index("providers_state_idx").on(t.state),
    index("providers_facility_type_idx").on(t.facilityType),
  ]
);

// ─── Tariffs ──────────────────────────────────────────────────────────────────

export const tariffs = pgTable("tariffs", {
  id: uuid("id").defaultRandom().primaryKey(),
  icd10Code: text("icd10_code").notNull(),
  bundleName: text("bundle_name").notNull(),
  category: text("category").notNull(),
  fixedPriceKobo: bigint("fixed_price_kobo", { mode: "number" }).notNull(),
  copayPercent: integer("copay_percent").default(10),
  eligibleFacilityTypes: text("eligible_facility_types").array().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Claims ───────────────────────────────────────────────────────────────────

export const claims = pgTable(
  "claims",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    policyId: uuid("policy_id")
      .notNull()
      .references(() => policies.id),
    providerId: uuid("provider_id")
      .notNull()
      .references(() => providers.id),
    tariffId: uuid("tariff_id")
      .notNull()
      .references(() => tariffs.id),
    totalAmountKobo: bigint("total_amount_kobo", { mode: "number" }).notNull(),
    walletPayoutKobo: bigint("wallet_payout_kobo", {
      mode: "number",
    }).notNull(),
    patientCopayKobo: bigint("patient_copay_kobo", {
      mode: "number",
    }).notNull(),
    status: claimStatusEnum("status").notNull().default("awaiting_otp"),
    otpCodeHash: text("otp_code_hash"),
    failedOtpAttempts: integer("failed_otp_attempts").default(0),
    payoutReference: text("payout_reference"),
    settledAt: timestamp("settled_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("claims_policy_id_idx").on(t.policyId),
    index("claims_provider_id_idx").on(t.providerId),
    index("claims_status_idx").on(t.status),
    index("claims_created_at_idx").on(t.createdAt),
  ]
);

// ─── Ledger Entries (Immutable Double-Entry) ──────────────────────────────────

export const ledgerEntries = pgTable(
  "ledger_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    transactionGroupId: uuid("transaction_group_id").notNull(),
    accountType: accountTypeEnum("account_type").notNull(),
    direction: directionEnum("direction").notNull(),
    amountKobo: bigint("amount_kobo", { mode: "number" }).notNull(),
    referenceId: uuid("reference_id"), // claim_id or policy_id
    memo: text("memo"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("ledger_tx_group_idx").on(t.transactionGroupId),
    index("ledger_account_type_idx").on(t.accountType),
    index("ledger_created_at_idx").on(t.createdAt),
  ]
);

// ─── Refund Requests (Beta Clause 5 Compliance) ──────────────────────────────

export const refundRequests = pgTable(
  "refund_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    enrolleeId: uuid("enrollee_id")
      .notNull()
      .references(() => users.id),
    policyId: uuid("policy_id")
      .notNull()
      .references(() => policies.id),
    requestedAmountKobo: bigint("requested_amount_kobo", { mode: "number" }).notNull(),
    transferFeeKobo: bigint("transfer_fee_kobo", { mode: "number" }).notNull(), // standard NIBSS fee (₦53.75)
    netPayoutKobo: bigint("net_payout_kobo", { mode: "number" }).notNull(),
    bankCode: text("bank_code").notNull(),
    bankName: text("bank_name").notNull(),
    accountNumber: text("account_number").notNull(),
    accountName: text("account_name").notNull(),
    status: refundStatusEnum("status").notNull().default("QUEUED"),
    nipReference: text("nip_reference"),
    otpCodeHash: text("otp_code_hash"),
    processedAt: timestamp("processed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("refund_enrollee_id_idx").on(t.enrolleeId),
    index("refund_policy_id_idx").on(t.policyId),
    index("refund_status_idx").on(t.status),
    index("refund_created_at_idx").on(t.createdAt),
  ]
);

// ─── Type Exports ─────────────────────────────────────────────────────────────

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Policy = typeof policies.$inferSelect;
export type NewPolicy = typeof policies.$inferInsert;
export type Dependent = typeof dependents.$inferSelect;
export type Provider = typeof providers.$inferSelect;
export type Tariff = typeof tariffs.$inferSelect;
export type Claim = typeof claims.$inferSelect;
export type NewClaim = typeof claims.$inferInsert;
export type LedgerEntry = typeof ledgerEntries.$inferSelect;
export type RefundRequest = typeof refundRequests.$inferSelect;
export type NewRefundRequest = typeof refundRequests.$inferInsert;
