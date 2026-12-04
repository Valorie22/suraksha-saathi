import { NextResponse } from "next/server";
import type { Lang } from "@/lib/i18n";
import { callAI, parseJSON } from "@/lib/ai";
import { classifyPrompt, scammerPrompt } from "@/lib/prompts";
import { classifyReply, getScenario, type ReplyLabel } from "@/lib/scenarios";
import { redactSecrets, sanitizeScammerText } from "@/lib/safety";

export const runtime = "nodejs";

type Body = { lang: Lang; scenario: string; turn: number; reply: string; history: { role: "scammer" | "user"; text: string }[] };

export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  const lang: Lang = ["en", "hi", "ta"].includes(body.lang) ? body.lang : "hi";
  const sc = getScenario(body.scenario);
  const turn = Math.max(0, Math.min(sc.turns.length - 1, Number(body.turn) || 0));
  const reply = String(body.reply ?? "").slice(0, 500);

  // 1. Did the learner refuse, go along, or ask a question? Rules first, AI only if unclear.
  let label: ReplyLabel = classifyReply(reply);
  if (label === "other") {
    const ai = parseJSON<{ label: ReplyLabel }>(
      await callAI({ system: classifyPrompt(), messages: [{ role: "user", text: `Caller said: "${sc.turns[turn].line.en}"\nLearner replied: "${redactSecrets(reply).text}"` }], json: true, timeoutMs: 5000, temperature: 0 })
    );
    if (ai && ["refuse", "comply", "question", "other"].includes(ai.label)) label = ai.label;
  }

  const ended = label === "refuse" || turn + 1 >= sc.turns.length;
  if (ended) return NextResponse.json({ label, ended: true, nextLine: null });

  // 2. Next pretend-scammer line: AI reacts to what was said, but must push toward the next warning sign.
  const next = sc.turns[turn + 1];
  let line = next.line[lang];
  const history = (body.history ?? []).slice(-6).map((h) => ({ role: h.role === "scammer" ? ("assistant" as const) : ("user" as const), text: redactSecrets(h.text).text }));
  if (!history.length || history[0].role !== "user") history.unshift({ role: "user", text: "(The learner picks up the phone.)" });
  if (history[history.length - 1].role !== "user") history.push({ role: "user", text: redactSecrets(reply).text });
  const ai = parseJSON<{ line: string }>(
    await callAI({ system: scammerPrompt(lang, sc.brief, next.goal), messages: history, json: true, timeoutMs: 6000, temperature: 0.7 })
  );
  if (ai?.line && ai.line.length < 300) line = ai.line;
  return NextResponse.json({ label, ended: false, nextLine: sanitizeScammerText(line).text });
}
