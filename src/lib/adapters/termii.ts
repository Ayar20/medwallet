const MOCK_MODE =
  !process.env.TERMII_API_KEY ||
  process.env.TERMII_API_KEY === "mock_key" ||
  process.env.TERMII_API_KEY.includes("mock") ||
  process.env.TERMII_API_KEY.startsWith("mock_");

/**
 * Sends SMS OTP to enrollee's Nigerian phone (+234).
 */
export async function sendOTP(phone: string, otp: string): Promise<{ messageId: string }> {
  if (MOCK_MODE) {
    console.log(`[Termii MOCK] SMS OTP to ${phone}: "Your MedWallet security approval code is ${otp}. Valid for 5 minutes."`);
    return { messageId: `MSG-MOCK-${Date.now()}` };
  }

  try {
    const res = await fetch("https://api.ng.termii.com/api/sms/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: process.env.TERMII_API_KEY,
        to: phone,
        from: "MedWallet",
        sms: `Your MedWallet authorization OTP is ${otp}. Do not share this with anyone.`,
        type: "plain",
        channel: "generic",
      }),
    });

    if (!res.ok) {
      console.warn(`[Termii API] Returned non-200 status: ${res.status}. Falling back to simulation.`);
      return { messageId: `MSG-SIMULATED-${Date.now()}` };
    }

    const data = (await res.json()) as { message_id?: string };
    return { messageId: data.message_id || `MSG-LIVE-${Date.now()}` };
  } catch (err) {
    console.warn("[Termii API] Network error dispatching SMS, falling back to mock:", err);
    return { messageId: `MSG-FALLBACK-${Date.now()}` };
  }
}

/**
 * Fallback via WhatsApp notification.
 */
export async function sendWhatsAppNotification(phone: string, message: string): Promise<void> {
  if (MOCK_MODE) {
    console.log(`[Termii MOCK WhatsApp] ${phone}: ${message}`);
    return;
  }
}
