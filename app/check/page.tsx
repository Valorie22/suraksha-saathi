"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LangProvider";
import { MicInput } from "@/components/MicInput";
import { SpeakButton } from "@/components/SpeakButton";
import { speak, stopSpeaking } from "@/lib/speech";
import { compressImage } from "@/lib/image";
import { MAX_SECONDS, startRecording, toClip, type AudioClip } from "@/lib/audio";
import type { LinkReport } from "@/lib/links";
import { PAYEE_RULE, type PayeeReport } from "@/lib/upi";

type Result =
  | { kind: "question"; question: string }
  | { kind: "verdict"; verdict: "scam" | "safe" | "unsure"; reason: string; nextStep: string }
  | { kind: "own_problem"; reason: string; nextStep: string }
  | { kind: "error"; message: string };
type Extra = { links?: LinkReport[]; payees?: PayeeReport[]; alreadyLost?: boolean; extracted?: string; mode?: "ai" | "rules" };
type Photo = { mime: string; base64: string; preview: string };

const ICON = { scam: "⛔", safe: "✅", unsure: "⚠️" } as const;

export default function CheckPage() {
  const { lang, t } = useLang();
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [clip, setClip] = useState<AudioClip | null>(null);
  const [sent, setSent] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [result, setResult] = useState<(Result & Extra) | null>(null);
  const [busy, setBusy] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [recSecs, setRecSecs] = useState<number | null>(null);
  const [mediaError, setMediaError] = useState("");
  const stopRec = useRef<(() => void) | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    speak(t.checkSpeech, lang);
  }, [lang, t.checkSpeech]);

  // Recording timer.
  useEffect(() => {
    if (recSecs === null) return;
    const id = setInterval(() => setRecSecs((s) => (s === null ? null : s + 1)), 1000);
    return () => clearInterval(id);
  }, [recSecs === null]); // eslint-disable-line react-hooks/exhaustive-deps

  const verdictWord = (v: "scam" | "safe" | "unsure") => (v === "scam" ? t.verdictScam : v === "safe" ? t.verdictSafe : t.verdictUnsure);

  function spokenFor(r: Result & Extra) {
    const lost = r.alreadyLost ? t.paidAlert + " " : "";
    if (r.kind === "question") return r.question;
    if (r.kind === "verdict") return `${lost}${verdictWord(r.verdict)}. ${r.reason} ${r.nextStep}`;
    if (r.kind === "own_problem") return `${lost}${r.reason} ${r.nextStep}`;
    return r.message;
  }

  async function run(msg: string, qs: string[], ans: string[]) {
    setBusy(true);
    setSent(true);
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          text: msg,
          questions: qs,
          answers: ans,
          image: photo ? { mime: photo.mime, base64: photo.base64 } : null,
          audio: clip ? { mime: clip.mime, base64: clip.base64 } : null,
        }),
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

  async function attachAudio(blob: Blob) {
    setMediaError("");
    setPreparing(true);
    try {
      setClip(await toClip(blob));
    } catch {
      setMediaError(t.audioError);
    } finally {
      setPreparing(false);
    }
  }

  async function record() {
    setMediaError("");
    stopSpeaking();
    try {
      stopRec.current = await startRecording((blob) => {
        setRecSecs(null);
        stopRec.current = null;
        attachAudio(blob);
      });
      setRecSecs(0);
    } catch {
      setMediaError(t.micDenied);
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
    stopRec.current?.();
    setMessage("");
    setPhoto(null);
    setClip(null);
    setSent(false);
    setQuestions([]);
    setAnswers([]);
    setResult(null);
    setMediaError("");
    speak(t.checkSpeech, lang);
  };

  const asking = result?.kind === "question";
  const done = result && result.kind !== "question";
  const hasMedia = !!photo || !!clip;
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <>
      <div className="page-head">
        <h1><span aria-hidden>🔍</span> {t.checkTitle}</h1>
        {!sent && !hasMedia && <p className="lead">{t.checkSpeech}</p>}
      </div>

      {!sent && (
        <div className="card">
          {!hasMedia && recSecs === null && (
            <MicInput onSubmit={start} placeholder={t.checkPlaceholder} multiline disabled={busy || preparing} />
          )}

          {/* Photo or recording attached: preview it, then check it. */}
          {hasMedia && (
            <div className="btn-col">
              {photo && <img src={photo.preview} alt={t.photoAdded} className="photo-preview" />}
              {clip && (
                <div className="media-box">
                  <p className="label">🎧 {t.audioAdded} · {mmss(clip.seconds)}</p>
                  <audio controls src={clip.url} />
                  {clip.trimmed && <p className="note">{t.audioTrimmed}</p>}
                </div>
              )}
              <button className="btn primary block" disabled={busy} onClick={() => start("")}>🔍 {t.checkTitle}</button>
              <button className="btn ghost block" onClick={() => { setPhoto(null); setClip(null); }}>✕ {t.removeMedia}</button>
            </div>
          )}

          {/* Recording in progress. */}
          {recSecs !== null && (
            <div className="btn-col" aria-live="polite">
              <p className="rec-status"><span className="rec-dot" aria-hidden /> {t.recordingNow} {mmss(recSecs)} / {mmss(MAX_SECONDS)}</p>
              <p className="note">{t.recordTip}</p>
              <button className="btn danger block" onClick={() => stopRec.current?.()}>⏹️ {t.stopRecording}</button>
            </div>
          )}

          {preparing && <p className="thinking">{t.preparing}</p>}
          {mediaError && <p className="banner" style={{ marginTop: 12 }}>{mediaError}</p>}

          {!hasMedia && recSecs === null && !preparing && (
            <div className="btn-col" style={{ marginTop: 14 }}>
              <div className="divider">{t.orAdd}</div>
              <label className="btn file-btn block">
                <span aria-hidden>📷</span> {t.addPhoto}
                <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setPhoto(await compressImage(f)); e.target.value = ""; }} />
              </label>
              <label className="btn file-btn block">
                <span aria-hidden>🎧</span> {t.addAudio}
                <input type="file" accept="audio/*,.opus,.ogg,.m4a,.mp3,.wav,.aac,.amr" onChange={(e) => { const f = e.target.files?.[0]; if (f) attachAudio(f); e.target.value = ""; }} />
              </label>
              <button className="btn block" onClick={record}>⏺️ {t.recordCall}</button>
            </div>
          )}
        </div>
      )}

      {sent && (
        <div className="chat">
          {message && <div className="bubble user">{message}</div>}
          {!message && photo && <img src={photo.preview} alt={t.photoAdded} className="photo-preview bubble user" />}
          {!message && clip && <div className="bubble user">🎧 {t.audioAdded} · {mmss(clip.seconds)}</div>}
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

      {busy && <p className="thinking" aria-live="polite">{clip ? t.listeningToClip : t.thinking}</p>}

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

        {/* What the AI read in the photo or heard in the recording, so the user can see it understood. */}
        {done && result.extracted && hasMedia && (
          <div className="card" style={{ marginTop: 16 }}>
            <h2>{clip ? "🎧 " + t.heardLabel : "📷 " + t.readLabel}</h2>
            <p className="transcript">{result.extracted}</p>
          </div>
        )}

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

        {done && result.payees && result.payees.length > 0 && (
          <div className="card" style={{ marginTop: 16 }}>
            <h2>💳 {t.payeeTitle}</h2>
            <ul className="links">
              {result.payees.map((p, i) => (
                <li key={i} className={p.risk === "high" ? "high" : p.risk === "official" ? "low" : p.risk === "medium" ? "medium" : "info"}>
                  <strong>
                    {p.risk === "high" ? "⛔ " + t.payeeHigh : p.risk === "medium" ? "⚠️ " + t.payeeMedium : p.risk === "official" ? "✅ " + t.payeeOfficial : "ℹ️ " + t.payeeInfo}
                  </strong>
                  <div className="host">{p.kind === "upi" ? "UPI: " : "📞 "}{p.value}</div>
                  <ul className="list-plain">{p.reasons.map((r, j) => <li key={j}>{r}</li>)}</ul>
                </li>
              ))}
            </ul>
            {result.payees.some((p) => p.kind === "upi") && <p className="banner" style={{ marginTop: 12 }}>💡 {PAYEE_RULE[lang]}</p>}
          </div>
        )}

        {(done || (result?.kind === "error")) && (
          <div className="btn-col" style={{ marginTop: 16 }}>
            <button className="btn primary block" onClick={reset}>↺ {t.checkAnother}</button>
            {done && <SpeakButton text={spokenFor(result)} />}
          </div>
        )}
        {done && result.mode === "rules" && <p className="note" style={{ marginTop: 8 }}>{t.aiOff}</p>}
      </div>
    </>
  );
}
