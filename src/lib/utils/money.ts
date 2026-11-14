// Money utilities for integer Kobo <-> Naira conversions

export const koboToNaira = (kobo: number): string => {
  return `₦${(kobo / 100).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const nairaToKobo = (naira: number): number => {
  return Math.round(naira * 100);
};

export const calculateCopay = (totalKobo: number, copayPercent: number = 10) => {
  const patientCopayKobo = Math.round((totalKobo * copayPercent) / 100);
  const walletPayoutKobo = totalKobo - patientCopayKobo;
  return { walletPayoutKobo, patientCopayKobo };
};
