/**
 * Meta WhatsApp Cloud API Webhook — GET + POST /api/whatsapp
 *
 * GET  → Webhook verification handshake (Meta calls this once to register)
 * POST → Incoming message handler with intent routing
 *
 * Meta requires a 200 OK within 20 seconds or it retries.
 * We ack immediately and process synchronously (acceptable at this scale).
 */

import { NextRequest, NextResponse } from "next/server";
import { memoryStore } from "@/lib/db/mock-data";
import { sendWhatsAppMessage, sendWhatsAppMenu } from "@/lib/adapters/whatsapp";
import { koboToNaira } from "@/lib/utils/money";

// ── ENV VALIDATION ──────────────────────────────────────────────────────────
const ENABLE_WHATSAPP = process.env.ENABLE_WHATSAPP_API === "true";
const VERIFY_TOKEN =
  process.env.WHATSAPP_VERIFY_TOKEN ?? "medwallet-whatsapp-verify-token";

if (
  process.env.NODE_ENV === "production" &&
  ENABLE_WHATSAPP &&
  !process.env.WHATSAPP_VERIFY_TOKEN
) {
  console.error(
    "[WhatsApp] WARNING: WHATSAPP_VERIFY_TOKEN not set in production."
  );
}

// ── GET: Webhook Verification ───────────────────────────────────────────────
export function GET(request: NextRequest): NextResponse {
  if (!ENABLE_WHATSAPP) {
    return NextResponse.json(
      {
        error: "CHANNEL_DEFERRED",
        message:
          "WhatsApp Cloud API channel is deferred during the 90-day closed beta pilot. Direct support is available via wa.me.",
      },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);

  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("[WhatsApp] Webhook verified successfully.");
    return new NextResponse(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }

  console.warn("[WhatsApp] Webhook verification failed — token mismatch.");
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

// ── POST: Message Handler ───────────────────────────────────────────────────

interface WaMessage {
  from: string;
  id: string;
  type: string;
  text?: { body: string };
  timestamp: string;
}

interface WaWebhookPayload {
  object: string;
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: string;
        messages?: WaMessage[];
        statuses?: unknown[];
      };
      field: string;
    }>;
  }>;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!ENABLE_WHATSAPP) {
    return NextResponse.json(
      {
        error: "CHANNEL_DEFERRED",
        message:
          "WhatsApp Cloud API channel is deferred during the 90-day closed beta pilot. Direct support is available via wa.me.",
      },
      { status: 503 }
    );
  }

  // Always return 200 immediately to satisfy Meta's 20-second ack requirement
  const ack = NextResponse.json({ status: "ok" }, { status: 200 });

  let payload: WaWebhookPayload;
  try {
    payload = (await request.json()) as WaWebhookPayload;
  } catch {
    // Malformed JSON — ack anyway to prevent Meta retry storm
    return ack;
  }

  // Guard: must be a WhatsApp Business message event
  if (payload.object !== "whatsapp_business_account") {
    return ack;
  }

  try {
    const change = payload.entry?.[0]?.changes?.[0];
    if (!change || change.field !== "messages") return ack;

    const messages = change.value.messages;
    if (!messages || messages.length === 0) return ack;

    const message = messages[0];
    if (message.type !== "text") return ack; // ignore audio/image/etc for now

    const senderPhone = message.from; // already E.164 e.g. "2348012345678"
    const normalizedPhone = senderPhone.startsWith("+")
      ? senderPhone
      : `+${senderPhone}`;
    const messageText = (message.text?.body ?? "").trim().toLowerCase();

    await routeIntent(normalizedPhone, messageText);
  } catch (err) {
    console.error("[WhatsApp] Message routing error:", err);
    // Don't re-throw — always return 200
  }

  return ack;
}

// ── INTENT ROUTER ───────────────────────────────────────────────────────────

const MENU_TRIGGERS = new Set([
  "hi",
  "hello",
  "hey",
  "menu",
  "medwallet",
  "start",
  "help",
  "0",
]);

async function routeIntent(phone: string, text: string): Promise<void> {
  // ── MENU ──
  if (MENU_TRIGGERS.has(text)) {
    await sendWhatsAppMenu(phone);
    return;
  }

  // ── BALANCE / COVERAGE STATUS ──
  if (text === "1" || text === "balance" || text === "status") {
    const record = memoryStore.findPolicyByCodeOrPhone(phone);

    if (!record) {
      await sendWhatsAppMessage(
        phone,
        "❌ *Account Not Found*\n\nNo MedWallet account is linked to this number.\n" +
          "Please register via the MedWallet app or visit a partner clinic to enroll."
      );
      return;
    }

    const { policy, user } = record;
    const usedCoverage = policy.usedCoverageKobo ?? 0;
    const remaining = policy.annualCoverageLimitKobo - usedCoverage;
    const tierLabel: Record<string, string> = {
      solo_500: "Solo Care — ₦500/week",
      family_1500: "Family Shield — ₦1,500/week",
      diaspora_usd: "Diaspora Parent — $10/month",
    };
    const statusEmoji: Record<string, string> = {
      active: "🟢",
      grace_period: "🟡",
      suspended: "🔴",
      pending_activation: "⚪",
    };

    const reply =
      `🏥 *MedWallet Balance Summary*\n` +
      `────────────────────\n` +
      `👤 *Enrollee:* ${user?.fullName ?? "Member"}\n` +
      `📋 *Plan:* ${tierLabel[policy.planTier] ?? policy.planTier}\n` +
      `${statusEmoji[policy.status] ?? "⚪"} *Status:* ${policy.status.toUpperCase()}\n` +
      `🔥 *Active Streak:* ${policy.consecutiveWeeksPaid ?? 0} consecutive weeks\n\n` +
      `💰 *Available Coverage:* ${koboToNaira(remaining)}\n` +
      `📊 *Used:* ${koboToNaira(usedCoverage)} of ${koboToNaira(policy.annualCoverageLimitKobo)}\n\n` +
      `_Reply *MENU* for more options._`;

    await sendWhatsAppMessage(phone, reply);
    return;
  }

  // ── NUBAN / PAYMENT DETAILS ──
  if (text === "2" || text === "nuban" || text === "account" || text === "pay") {
    const record = memoryStore.findPolicyByCodeOrPhone(phone);

    if (!record) {
      await sendWhatsAppMessage(
        phone,
        "❌ *Account Not Found*\n\nPlease register via the MedWallet app first."
      );
      return;
    }

    const { policy } = record;
    const reply =
      `🏦 *Your MedWallet Dedicated NUBAN*\n` +
      `────────────────────\n` +
      `🏛️ *Bank:* ${policy.virtualBankName}\n` +
      `🔢 *Account Number:* \`${policy.virtualNuban}\`\n\n` +
      `💳 *How to pay your weekly premium:*\n` +
      `• Transfer ₦500/week (Solo) or ₦1,500/week (Family)\n` +
      `• Use any bank app, USSD, or internet banking\n` +
      `• Payment is auto-detected within 60 seconds\n\n` +
      `📌 *Save this number in your contacts* as "MedWallet Premium" for quick transfers.\n\n` +
      `_Reply *MENU* for more options._`;

    await sendWhatsAppMessage(phone, reply);
    return;
  }

  // ── DEFAULT FALLBACK ──
  await sendWhatsAppMessage(
    phone,
    "🤔 I didn't quite catch that.\n\n" +
      "Type *MENU* to see what MedWallet can do for you, or choose:\n\n" +
      "*1* — Check Balance & Coverage\n" +
      "*2* — View Your NUBAN\n\n" +
      "For urgent help, call *0800-MEDWALLET* (toll-free)."
  );
}
