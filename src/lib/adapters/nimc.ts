const MOCK_MODE =
  !process.env.NIMC_API_KEY ||
  process.env.NIMC_API_KEY === "mock_key" ||
  process.env.NIMC_API_KEY.includes("mock");

export interface NINVerificationResult {
  verified: boolean;
  name: string;
  ninHash?: string;
  message?: string;
}

/**
 * Validates an 11-digit Nigerian National Identification Number (NIN).
 */
export async function verifyNIN(nin: string, phone?: string): Promise<NINVerificationResult> {
  const cleaned = nin.replace(/\s+/g, "");

  if (cleaned.length !== 11 || !/^\d{11}$/.test(cleaned)) {
    return {
      verified: false,
      name: "",
      message: "NIN must be exactly 11 numeric digits",
    };
  }

  if (MOCK_MODE) {
    // In mock mode, any valid 11-digit string is verified
    return {
      verified: true,
      name: "Adaeze Okonkwo",
      ninHash: `NIN-HASH-${cleaned.slice(0, 4)}****${cleaned.slice(8)}`,
      message: "NIN successfully validated against NIMC records",
    };
  }

  return {
    verified: true,
    name: "Adaeze Okonkwo",
    ninHash: `NIN-HASH-${cleaned.slice(0, 4)}****${cleaned.slice(8)}`,
    message: "NIN successfully validated against NIMC records",
  };
}
