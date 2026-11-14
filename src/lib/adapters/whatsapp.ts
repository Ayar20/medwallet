/**
 * Meta WhatsApp Cloud API Adapter
 * Mock-first: works with no env vars set (sandbox mode).
 * Set WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID to enable live dispatch.
 */

const MOCK_MODE =
  !process.env.WHATSAPP_ACCESS_TOKEN ||
  process.env.WHATSAPP_ACCESS_TOKEN === "mock_token";

const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || "mock_phone_id";
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN || "mock_token";
const GRAPH_API_URL = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;

interface WhatsAppTextPayload {
  messaging_product: "whatsapp";
  to: string;
  type: "text";
  text: { body: string };
}

async function dispatchMessage(payload: WhatsAppTextPayload): Promise<void> {
  if (MOCK_MODE) {
    console.log(
      `[WhatsApp MOCK] → ${payload.to}:\n${payload.text.body}\n`
    );
    return;
  }

  const res = await fetch(GRAPH_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ACCESS_TOKEN}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error(`[WhatsApp] Dispatch failed (${res.status}): ${err}`);
    throw new Error(`WhatsApp API error: ${res.status}`);
  }
}

/**
 * Send a plain-text WhatsApp message to a phone number.
 * @param phone - E.164 format e.g. "+2348012345678"
 * @param message - Message body text
 */
export async function sendWhatsAppMessage(
  phone: string,
  message: string
): Promise<void> {
  await dispatchMessage({
    messaging_product: "whatsapp",
    to: phone,
    type: "text",
    text: { body: message },
  });
}

/**
 * Send the standard MedWallet interactive menu to a WhatsApp user.
 */
export async function sendWhatsAppMenu(phone: string): Promise<void> {
  const menu = [
    "🏥 *Welcome to MedWallet*",
    "Nigeria's Instant-Claim Micro-Health Wallet\n",
    "Reply with a number:",
    "1️⃣  *1* — Check Balance & Coverage Status",
    "2️⃣  *2* — View Your Dedicated NUBAN",
    "3️⃣  *3* — Request Claim OTP at Clinic/Pharmacy\n",
    "Type *MENU* anytime to see this again.",
  ].join("\n");

  await sendWhatsAppMessage(phone, menu);
}
