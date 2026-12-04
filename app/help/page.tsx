"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/components/LangProvider";
import { MicInput } from "@/components/MicInput";
import { SpeakButton } from "@/components/SpeakButton";
import { speak } from "@/lib/speech";
import { buildSummary, CHIPS, FIELD_ORDER, QUESTIONS, spokenSummary, extractFacts, type Facts, type FieldId } from "@/lib/complaint";
import { redactSecrets } from "@/lib/safety";
import { NO_WORDS } from "@/lib/i18n";

type Stage = "urgent" | "questions" | "summary";

export default function HelpPage() {
  const { lang, t } = useLang();
  const [stage, setStage] = useState<Stage>("urgent");
  const [facts, setFacts] = useState<Facts>({});
  const [asked, setAsked] = useState<FieldId[]>([]);
  const [current, setCurrent] = useState<FieldId>("what");
  const [showBank, setShowBank] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  // Urgent steps are spoken the moment this screen opens (well under 15 seconds).
  useEffect(() => {
    if (stage === "urgent") speak(t.urgentSpeech, lang);
  }, [lang, stage, t.urgentSpeech]);

  useEffect(() => {
    if (stage === "questions") speak(QUESTIONS[lang][current], lang);
  }, [stage, current, lang]);

  const nextField = (f: Facts, done: FieldId[]): FieldId | null => FIELD_ORDER.find((id) => !done.includes(id) && !f[id]) ?? null;

  async function answer(raw: string | null) {
    let value = raw ? redactSecrets(raw, t.secretHidden).text : "";
    // A plain "no" to "do you have the transaction ID?" means it is not known.
    if (current === "txn" && value.length < 15 && NO_WORDS.test(value)) value = t.notGiven;
    let f: Facts = { ...facts };
    if (value) f[current] = value;
    const done = [...asked, current];
    // After the first story, pull out facts already mentioned so we don't ask twice.
    if (current === "what" && value) {
      setBusy(true);
      try {
        const res = await fetch("/api/help", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: value, lang }) });
        const data = await res.json();
        f = { ...data.facts, ...f };
      } catch {
        f = { ...extractFacts(value), ...f };
      }
      setBusy(false);
    }
    setFacts(f);
    setAsked(done);
    const nxt = nextField(f, done);
    if (nxt) setCurrent(nxt);
    else finish(f);
  }

  function finish(f: Facts) {
    setStage("summary");
    speak(t.summaryIntro + " " + spokenSummary(f, lang), lang);
  }

  const summary = buildSummary(facts, lang, t.notGiven);
  const total = FIELD_ORDER.length;
  const qNumber = FIELD_ORDER.indexOf(current) + 1;

  return (
    <>
      <div className="page-head">
        <h1><span aria-hidden>🆘</span> {t.helpTitle}</h1>
      </div>

      {stage === "urgent" && (
        <>
          <div className="alert" role="alert">
            <h2>{t.urgentTitle}</h2>
            <ol className="steps">
              {t.urgentSteps.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          </div>
          <a className="big-btn help" href="tel:1930">
            <span className="icon" aria-hidden>📞</span>
            <span className="text"><strong>{t.call1930}</strong><small>{t.call1930Sub}</small></span>
            <span className="chev" aria-hidden>›</span>
          </a>
          <button className="big-btn check" onClick={() => { setShowBank(true); speak(t.callBankInfo, lang); }}>
            <span className="icon" aria-hidden>🏦</span>
            <span className="text"><strong>{t.callBank}</strong><small>💳 📒</small></span>
            <span className="chev" aria-hidden>›</span>
          </button>
          {showBank && <div className="banner">{t.callBankInfo}</div>}
          <div className="btn-row">
            <SpeakButton text={t.urgentSpeech} />
            <button className="btn primary" onClick={() => setStage("questions")}>📝 {t.startQuestions}</button>
          </div>
        </>
      )}

      {stage === "questions" && (
        <>
          <p className="banner">🔒 {t.noSecrets}</p>
          <div className="card">
            <p className="progress">{t.questionOf(qNumber, total)}</p>
            <div className="bar" aria-hidden style={{ margin: "6px 0 14px" }}><span style={{ width: `${(qNumber / total) * 100}%` }} /></div>
            <h2>{QUESTIONS[lang][current]}</h2>
            {CHIPS[current] && (
              <div className="chips" style={{ margin: "8px 0 12px" }}>
                {CHIPS[current]![lang].map((c) => (
                  <button key={c} className="chip" onClick={() => answer(c)}>{c}</button>
                ))}
              </div>
            )}
            <MicInput onSubmit={answer} disabled={busy} multiline={current === "what"} />
            <div className="btn-row" style={{ marginTop: 12 }}>
              <SpeakButton text={QUESTIONS[lang][current]} />
              <button className="btn ghost" onClick={() => answer(null)} disabled={busy}>{t.skip} ⏭️</button>
            </div>
            {busy && <p className="thinking">{t.thinking}</p>}
          </div>
        </>
      )}

      {stage === "summary" && (
        <>
          <div className="verdict safe">
            <div className="tag"><span className="icon" aria-hidden>📝</span>{t.summaryTitle}</div>
            <p className="row">{t.summaryIntro}</p>
          </div>
          <pre className="summary">{summary}</pre>
          <div className="btn-row">
            <button className="btn primary" onClick={() => speak(spokenSummary(facts, lang), lang)}>🔊 {t.readAloud}</button>
            <button
              className="btn"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(summary);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                } catch {}
              }}
            >
              📋 {copied ? t.copied : t.copy}
            </button>
            <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(summary)}`} target="_blank" rel="noreferrer">💬 {t.shareWA}</a>
          </div>
          <div className="btn-row">
            <a className="btn danger" href="tel:1930">📞 {t.call1930}</a>
            <a className="btn" href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">🌐 {t.openPortal}</a>
          </div>
          <button className="btn ghost block" onClick={() => { setFacts({}); setAsked([]); setCurrent("what"); setStage("urgent"); }}>↺ {t.startOver}</button>
        </>
      )}
    </>
  );
}
