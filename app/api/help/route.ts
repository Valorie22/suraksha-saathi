import { NextResponse } from "next/server";
import type { Lang } from "@/lib/i18n";
import { callAI, parseJSON } from "@/lib/ai";
import { extractFacts, FIELD_ORDER, type Facts } from "@/lib/complaint";
import { redactSecrets } from "@/lib/safety";

export const runtime = "nodejs";

// Reads the victim's story and fills in the facts it already contains,
// so the app does not ask questions the person has already answered.
export async function POST(req: Request) {
  const { text, lang } = (await req.json()) as { text: string; lang: Lang };
  const story = redactSecrets(String(text ?? "").slice(0, 3000)).text;
  const facts: Facts = extractFacts(story);

  const ai = parseJSON<Facts>(
    await callAI({
      system: `Extract facts from a scam victim's story for a police complaint. The story may be in English, Hindi, Hinglish or Tamil.
Only fill a field if the story clearly says it. Never guess. Use null for missing fields. Keep values short, in the same language as the story.
Never include OTPs, PINs, passwords or the victim's own card/account numbers.
Fields: when (time it happened), amount (money lost, with ₹), method (UPI/card/net banking/other), toWhom (scammer's UPI ID, number or name), txn (transaction ID or UTR), bank (victim's bank name), contact (how scammer contacted: call/WhatsApp/SMS/link).
Return ONLY JSON with keys: when, amount, method, toWhom, txn, bank, contact.`,
      messages: [{ role: "user", text: story }],
      json: true,
      timeoutMs: 7000,
      temperature: 0,
    })
  );
  if (ai) {
    for (const k of FIELD_ORDER) {
      const v = (ai as any)[k];
      if (k !== "what" && typeof v === "string" && v.trim() && v.toLowerCase() !== "null" && !facts[k]) facts[k] = redactSecrets(v).text;
    }
  }
  return NextResponse.json({ facts, lang });
}
