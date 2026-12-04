import { NextResponse } from "next/server";
import type { Lang } from "@/lib/i18n";
import { callAI, parseJSON, aiProvider } from "@/lib/ai";
import { checkPrompt } from "@/lib/prompts";
import { analyse, ruleDecision, NEXT_STEPS, SIGNAL_TEXT, topReason, FOLLOW_UPS, SAFE_REASON, UNSURE_REASON, OWN_REASON, type Verdict } from "@/lib/rules";
import { redactSecrets, sanitizeHelperText } from "@/lib/safety";

export const runtime = "nodejs";
export const maxDuration = 30;

type Body = {
  lang: Lang;
  text: string;
  questions?: string[];
  answers?: string[];
  image?: { mime: string; base64: string } | null;
  audio?: { mime: string; base64: string } | null;
};

type AIOut = {
  action: "ask" | "verdict";
  question?: string;
  verdict?: Verdict | "help";
  reason?: string;
  next_step?: string;
  already_lost?: boolean;
  extracted_text?: string;
};

const NO_PHOTO: Record<Lang, string> = {
  en: "I could not read the photo. Please read the message out loud or type it.",
  hi: "फ़ोटो पढ़ नहीं पाया। कृपया मैसेज बोलकर सुनाएँ या लिखें।",
  ta: "படத்தைப் படிக்க முடியவில்லை. மெசேஜை வாய்விட்டுப் படியுங்கள் அல்லது தட்டச்சு செய்யுங்கள்.",
};

const NO_AUDIO: Record<Lang, string> = {
  en: "I could not listen to the recording. Please tell me what the caller said, or type it.",
  hi: "रिकॉर्डिंग सुन नहीं पाया। कृपया बताइए कि कॉल करने वाले ने क्या कहा, या लिखिए।",
  ta: "பதிவைக் கேட்க முடியவில்லை. அழைத்தவர் என்ன சொன்னார் என்று சொல்லுங்கள், அல்லது தட்டச்சு செய்யுங்கள்.",
};

export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  const lang: Lang = ["en", "hi", "ta"].includes(body.lang) ? body.lang : "hi";
  const questions = (body.questions ?? []).slice(0, 2);
  const answers = (body.answers ?? []).slice(0, 2).map((a) => redactSecrets(a).text);
  const text = redactSecrets(String(body.text ?? "").slice(0, 4000)).text;
  const photo = body.image && body.image.base64.length < 7_000_000 ? body.image : null;
  // A voice note / call recording (sent as a small WAV by the app, max 90 s). Handled like a photo.
  const audio = body.audio && body.audio.mime.startsWith("audio/") && body.audio.base64.length < 4_500_000 ? body.audio : null;
  const image = photo ?? audio;

  if (!text.trim() && !image) return NextResponse.json({ error: "empty" }, { status: 400 });
  if (image && !aiProvider() && !text.trim()) {
    return NextResponse.json({ kind: "error", message: audio ? NO_AUDIO[lang] : NO_PHOTO[lang] });
  }

  const allUserText = [text, ...answers].join("\n");
  const rules = analyse(allUserText, lang);
  const hints = JSON.stringify({
    signals: rules.signals.map((s) => SIGNAL_TEXT[s].en),
    links: rules.links.map((l) => ({ host: l.host, risk: l.risk })),
    upi_and_phone: rules.payees.map((p) => ({ value: p.value, risk: p.risk })),
  });

  // Ask the AI (fast model, 9 s limit). If it fails we use the rule engine.
  // Reading a photo takes the model longer (often 6-12 s on the free plan), so photos get 20 s,
  // and recordings (listen + transcribe) get 25 s.
  const convo =
    `MESSAGE OR CALL DESCRIPTION FROM USER:\n${text || (audio ? "(listen to the attached call recording / voice note)" : "(see screenshot)")}` +
    questions.map((q, i) => `\n\nFollow-up question ${i + 1}: ${q}\nUser answer: ${answers[i] ?? ""}`).join("");
  const ai = parseJSON<AIOut>(
    await callAI({ system: checkPrompt(lang, answers.length, hints), messages: [{ role: "user", text: convo }], image: image ?? undefined, json: true, timeoutMs: audio ? 25000 : image ? 20000 : 9000 })
  );

  let extracted = "";
  if (image && ai?.extracted_text) {
    extracted = redactSecrets(ai.extracted_text).text;
    // Run the rules on what the screenshot says too.
    const more = analyse(extracted, lang);
    more.signals.forEach((s) => !rules.signals.includes(s) && rules.signals.push(s));
    rules.score += more.score;
    // Add links found in the photo, without listing the same website twice.
    for (const l of more.links) if (!rules.links.some((x) => x.host === l.host)) rules.links.push(l);
    for (const p of more.payees) if (!rules.payees.some((x) => x.value === p.value)) rules.payees.push(p);
  }
  if (image && !ai && !text.trim()) {
    return NextResponse.json({ kind: "error", message: audio ? NO_AUDIO[lang] : NO_PHOTO[lang] });
  }

  const alreadyLost = rules.alreadyLost || !!ai?.already_lost;
  const base = { links: rules.links, payees: rules.payees, alreadyLost, extracted, mode: ai ? "ai" : "rules" };

  if (!ai) {
    const r = ruleDecision(text + "\n" + extracted, answers, lang);
    return NextResponse.json({ ...r, ...base });
  }

  // The answer is read aloud by a Hindi or Tamil voice, so it must be in that script.
  // If the AI slips into Roman letters (e.g. after a Hinglish message), use our own written line instead.
  const SCRIPT: Partial<Record<Lang, RegExp>> = { hi: /[ऀ-ॿ]/, ta: /[஀-௿]/ };
  const clean = (s: string | undefined, fallback: string) => {
    const t = sanitizeHelperText(s ?? "", lang).text;
    if (!t || (SCRIPT[lang] && !SCRIPT[lang]!.test(t))) return fallback;
    return t;
  };

  if (ai.action === "ask" && answers.length < 2 && ai.question && rules.score < 5) {
    return NextResponse.json({ kind: "question", question: clean(ai.question, FOLLOW_UPS[lang][answers.length]), ...base });
  }

  if (ai.verdict === "help") {
    // Fixed, carefully written advice for "my own account has a problem" (safest wording).
    return NextResponse.json({ kind: "own_problem", reason: OWN_REASON[lang], nextStep: NEXT_STEPS.own_problem[lang], ...base });
  }

  // Combine AI and rules: strong rule evidence is never overruled by a "safe" answer.
  let verdict: Verdict = ai.verdict === "scam" || ai.verdict === "safe" || ai.verdict === "unsure" ? ai.verdict : "unsure";
  const fallbackReason = verdict === "safe" ? SAFE_REASON[lang] : verdict === "unsure" ? UNSURE_REASON[lang] : topReason(rules.signals, lang);
  let reason = clean(ai.reason, fallbackReason);
  let nextStep = clean(ai.next_step, NEXT_STEPS[verdict][lang]);
  if (verdict !== "scam" && rules.score >= 5) {
    verdict = "scam";
    reason = topReason(rules.signals, lang);
    nextStep = NEXT_STEPS.scam[lang];
  } else if (verdict === "safe" && rules.score >= 2) {
    verdict = "unsure";
    reason = topReason(rules.signals, lang);
    nextStep = NEXT_STEPS.unsure[lang];
  }
  if (!reason) reason = topReason(rules.signals, lang);
  if (!nextStep) nextStep = NEXT_STEPS[verdict][lang];
  return NextResponse.json({ kind: "verdict", verdict, reason, nextStep, ...base });
}
