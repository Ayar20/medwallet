import Dexie, { type Table } from "dexie";

export interface OfflineProvider {
  id: string;
  facilityName: string;
  facilityType: "pharmacy" | "primary_clinic" | "diagnostic_lab";
  facilityCode: string;
  state: string;
  lga: string;
  address: string;
  lat?: string;
  lng?: string;
  phone?: string;
  isVerified: boolean;
}

export interface OfflinePolicy {
  id: string;
  enrolleeCode: string;
  planTier: string;
  status: string;
  consecutiveWeeksPaid: number;
  annualCoverageLimitKobo: number;
  usedCoverageKobo: number;
  virtualNuban?: string;
  virtualBankName?: string;
  nextDebitDate?: string;
  totpSecret?: string;
  fullName: string;
  phone: string;
}

export interface OfflineClaim {
  id: string;
  policyId: string;
  providerId: string;
  tariffId: string;
  totalAmountKobo: number;
  walletPayoutKobo: number;
  patientCopayKobo: number;
  status: string;
  createdAt: string;
  synced: boolean;
}

export interface OfflineTariff {
  id: string;
  icd10Code: string;
  bundleName: string;
  category: string;
  fixedPriceKobo: number;
  copayPercent: number;
  eligibleFacilityTypes: string[];
}

export class MedWalletDexie extends Dexie {
  providers!: Table<OfflineProvider>;
  policies!: Table<OfflinePolicy>;
  claims!: Table<OfflineClaim>;
  tariffs!: Table<OfflineTariff>;

  constructor() {
    super("MedWalletDB");
    this.version(1).stores({
      providers: "id, facilityType, state, lga, facilityCode",
      policies: "id, enrolleeCode, status",
      claims: "id, policyId, status, synced",
      tariffs: "id, category, icd10Code",
    });
  }
}

export const offlineDb = new MedWalletDexie();
