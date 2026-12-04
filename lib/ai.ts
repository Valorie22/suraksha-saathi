// Small AI client. Uses Google Gemini if GEMINI_API_KEY is set, otherwise OpenAI if OPENAI_API_KEY is set.
// Returns null when no key is set, on error, or on timeout, so callers can fall back to the rule engine.
// Server-side only: keys never reach the browser.

export type AIMessage = { role: "user" | "assistant"; text: string };
// A photo or an audio clip sent along with the text (Gemini reads both as inline data).
export type AIImage = { mime: string; base64: string };

export function aiProvider(): "gemini" | "openai" | null {
  if (process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.OPENAI_API_KEY) return "openai";
  return null;
}

export async function callAI(opts: {
  system: string;
  messages: AIMessage[];
  image?: AIImage;
  json?: boolean;
  timeoutMs?: number;
  temperature?: number;
}): Promise<string | null> {
  const provider = aiProvider();
  if (!provider) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 12000);
  try {
    return provider === "gemini" ? await gemini(opts, ctrl.signal) : await openai(opts, ctrl.signal);
  } catch (e) {
    console.error("AI call failed:", (e as Error).message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Free Gemini keys have a small per-minute limit for each model. If the main model is busy (503)
// or over its limit (429), try the next model: each one has its own free quota.
const BACKUP_MODELS = ["gemini-3.1-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash"];

async function gemini(opts: Parameters<typeof callAI>[0], signal: AbortSignal) {
  const main = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const models = [main, ...BACKUP_MODELS.filter((m) => m !== main)];
  let lastError: Error | null = null;
  for (const model of models) {
    try {
      return await geminiOnce(model, opts, signal);
    } catch (e) {
      lastError = e as Error;
      if (signal.aborted || !/Gemini (429|503|500|404)/.test(lastError.message)) break;
    }
  }
  throw lastError ?? new Error("Gemini failed");
}

async function geminiOnce(model: string, opts: Parameters<typeof callAI>[0], signal: AbortSignal) {
  const contents = opts.messages.map((m, i) => {
    const parts: any[] = [{ text: m.text }];
    if (opts.image && i === opts.messages.length - 1 && m.role === "user") {
      parts.push({ inline_data: { mime_type: opts.image.mime, data: opts.image.base64 } });
    }
    return { role: m.role === "assistant" ? "model" : "user", parts };
  });
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.system }] },
      contents,
      generationConfig: {
        temperature: opts.temperature ?? 0.3,
        // Newer models may "think" first; leave room so the answer is not cut off.
        maxOutputTokens: 2048,
        ...(opts.json ? { responseMimeType: "application/json" } : {}),
        ...(model.startsWith("gemini-2.5-flash") ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
      },
    }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return (data.candidates?.[0]?.content?.parts ?? []).filter((p: any) => !p.thought).map((p: any) => p.text ?? "").join("") || null;
}

async function openai(opts: Parameters<typeof callAI>[0], signal: AbortSignal) {
  // The small OpenAI chat model cannot listen to audio; the caller falls back to a friendly message.
  if (opts.image?.mime.startsWith("audio/")) throw new Error("OpenAI audio not supported in this app");
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const messages: any[] = [{ role: "system", content: opts.system }];
  opts.messages.forEach((m, i) => {
    if (opts.image && i === opts.messages.length - 1 && m.role === "user") {
      messages.push({
        role: "user",
        content: [
          { type: "text", text: m.text },
          { type: "image_url", image_url: { url: `data:${opts.image.mime};base64,${opts.image.base64}` } },
        ],
      });
    } else messages.push({ role: m.role, content: m.text });
  });
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model,
      messages,
      temperature: opts.temperature ?? 0.3,
      max_tokens: 800,
      ...(opts.json ? { response_format: { type: "json_object" } } : {}),
    }),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? null;
}

/** Parse JSON from a model reply, tolerating ```json fences. */
export function parseJSON<T>(text: string | null): T | null {
  if (!text) return null;
  const cleaned = text.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const m = cleaned.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try {
      return JSON.parse(m[0]) as T;
    } catch {
      return null;
    }
  }
}
