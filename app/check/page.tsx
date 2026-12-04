"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LangProvider";
import { MicInput } from "@/components/MicInput";
import { SpeakButton } from "@/components/SpeakButton";
import { speak } from "@/lib/speech";
import { compressImage } from "@/lib/image";
import type { LinkReport } from "@/lib/links";

type Result =
  | { kind: "question"; question: string }
  | { kind: "verdict"; verdict: "scam" | "safe" | "unsure"; reason: string; nextStep: string }
  | { kind: "own_problem"; reason: string; nextStep: string }
  | { kind: "error"; message: string };
type Extra = { links?: LinkReport[]; alreadyLost?: boolean; extracted?: string; mode?: "ai" | "rules" };

const ICON = { scam: "⛔", safe: "✅", unsure: "⚠️" } as const;

export default function CheckPage() {
  const { lang, t } = useLang();
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<{ mime: string; base64: string; preview: string } | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [result, setResult] = useState<(Result & Extra) | null>(null);
  const [busy, setBusy] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    speak(t.checkSpeech, lang);
  }, [lang, t.checkSpeech]);

  const verdictWord = (v: "scam" | "safe" | "unsure") => (v === "scam" ? t.verdictScam : v === "safe" ? t.verdictSafe : t.verdictUnsure);

  function spokenFor(r: Result & Extra) {
    const lost = r.alreadyLost ? t.paidAlert + " " : "";
    if (r.kind === "question") return r.question;
    if (r.kind === "verdict") return `${lost}${verdictWord(r.verdict)}. ${r.reason} ${r.nextStep}`;
    if (r.kind === "own_problem") return `${lost}${r.reason} ${r.nextStep}`;
    return r.message;
  }

  async function run(msg: string, qs: string[], ans: string[], img = photo) {
    setBusy(true);
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, text: msg, questions: qs, answers: ans, image: img ? { mime: img.mime, base64: img.base64 } : null }),
      });
      const data = (await res.json()) as Result & Extra;
      if (data.kind === "question") setQuestions([...qs, data.question]);
      setResult(data);
      speak(spokenFor(data), lang);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch {
      setResult({ kind: "error", message: t.notUnderstood });
    } finally {
      setBusy(false);
    }
  }

  const start = (text: string) => {
    setMessage(text);
    run(text, [], []);
  };
  const answer = (text: string) => {
    const ans = [...answers, text];
    setAnswers(ans);
    run(message, questions, ans);
  };
  const reset = () => {
    setMessage("");
    setPhoto(null);
    setQuestions([]);
    setAnswers([]);
    setResult(null);
    speak(t.checkSpeech, lang);
  };

  const asking = result?.kind === "question";
  const done = result && result.kind !== "question";

  return (
    <>
      <div className="page-head">
        <h1><span aria-hidden>🔍</span> {t.checkTitle}</h1>
        {!message && !photo && !result && <p className="lead">{t.checkSpeech}</p>}
      </div>

      {!message && !result && (
        <div className="card">
          <MicInput onSubmit={start} placeholder={t.checkPlaceholder} multiline disabled={busy} />
          <div className="btn-row" style={{ marginTop: 12 }}>
            {!photo ? (
              <label className="btn file-btn block">
                <span aria-hidden>📷</span> {t.addPhoto}
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setPhoto(await compressImage(f));
                  }}
                />
              </label>
            ) : (
              <>
                <img src={photo.preview} alt={t.photoAdded} className="photo-preview" />
                <button className="btn primary" disabled={busy} onClick={() => start("")}>
                  🔍 {t.checkTitle}
                </button>
                <button className="btn ghost" onClick={() => setPhoto(null)}>
                  {t.removePhoto}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {(message || questions.length > 0) && (
        <div className="chat">
          {message && <div className="bubble user">{message}</div>}
          {!message && photo && <img src={photo.preview} alt={t.photoAdded} className="photo-preview bubble user" />}
          {questions.map((q, i) => (
            <div key={i} className="chat">
              <div className="bubble app">
                <span className="who">{t.questionLabel}</span>
                {q}
              </div>
              {answers[i] && <div className="bubble user">{answers[i]}</div>}
            </div>
          ))}
        </div>
      )}

      {busy && <p className="thinking" aria-live="polite">{t.thinking}</p>}

      <div ref={resultRef} aria-live="polite">
        {asking && !busy && (
          <div className="card">
            <div className="chips" style={{ marginBottom: 12 }}>
              <button className="chip" onClick={() => answer(lang === "ta" ? "ஆம்" : lang === "hi" ? "हाँ" : "Yes")}>👍 {lang === "ta" ? "ஆம்" : lang === "hi" ? "हाँ" : "Yes"}</button>
              <button className="chip" onClick={() => answer(lang === "ta" ? "இல்லை" : lang === "hi" ? "नहीं" : "No")}>👎 {lang === "ta" ? "இல்லை" : lang === "hi" ? "नहीं" : "No"}</button>
            </div>
            <MicInput onSubmit={answer} disabled={busy} />
          </div>
        )}

        {done && result.alreadyLost && (
          <div className="alert" style={{ marginBottom: 16 }}>
            <h2>🆘 {t.paidAlert}</h2>
            <div className="btn-row">
              <a className="btn danger" href="tel:1930">📞 {t.call1930}</a>
              <Link className="btn" href="/help">{t.goHelp}</Link>
            </div>
          </div>
        )}

        {result?.kind === "verdict" && (
          <div className={`verdict ${result.verdict}`}>
            <div className="tag">
              <span className="icon" aria-hidden>{ICON[result.verdict]}</span>
              {verdictWord(result.verdict)}
            </div>
            <p className="row"><span className="label">💬 {t.reasonLabel}</span>{result.reason}</p>
            <p className="row"><span className="label">👉 {t.nextLabel}</span>{result.nextStep}</p>
          </div>
        )}

        {result?.kind === "own_problem" && (
          <div className="verdict unsure">
            <div className="tag"><span className="icon" aria-hidden>🏦</span>{t.helpAdviceTitle}</div>
            <p className="row">{result.reason}</p>
            <p className="row"><span className="label">👉 {t.nextLabel}</span>{result.nextStep}</p>
          </div>
        )}

        {result?.kind === "error" && <div className="banner">{result.message}</div>}

        {done && result.links && result.links.length > 0 && (
          <div className="card" style={{ marginTop: 16 }}>
            <h2>🔗 {t.linkTitle}</h2>
            <ul className="links">
              {result.links.map((l, i) => (
                <li key={i} className={l.risk}>
                  <strong>{l.risk === "high" ? "⛔ " + t.linkHigh : l.risk === "medium" ? "⚠️ " + t.linkMedium : "✅ " + t.linkLow}</strong>
                  {/* Shown as plain text on purpose: scam links are never clickable here. */}
                  <div className="host">{l.host}</div>
                  <ul className="list-plain">{l.reasons.map((r, j) => <li key={j}>{r}</li>)}</ul>
                </li>
              ))}
            </ul>
          </div>
        )}

        {done && (
          <div className="btn-col" style={{ marginTop: 16 }}>
            <button className="btn primary block" onClick={reset}>↺ {t.checkAnother}</button>
            <SpeakButton text={spokenFor(result)} />
          </div>
        )}
        {done && result.mode === "rules" && <p className="note" style={{ marginTop: 8 }}>{t.aiOff}</p>}
      </div>
    </>
  );
}
