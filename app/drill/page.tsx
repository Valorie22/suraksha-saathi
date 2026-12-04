"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LangProvider";
import { MicInput } from "@/components/MicInput";
import { speak } from "@/lib/speech";
import { looksLikeSharedCode, redactSecrets } from "@/lib/safety";
import { buildDebrief, SCENARIOS, SIGNS, type ReplyLabel, type Scenario, type TurnResult } from "@/lib/scenarios";

type Line = { role: "scammer" | "user"; text: string };
const SCAMMER_VOICE = { pitch: 0.75, rate: 1.0 };

export default function DrillPage() {
  const { lang, t } = useLang();
  const [sc, setSc] = useState<Scenario | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [turn, setTurn] = useState(0);
  const [results, setResults] = useState<TurnResult[]>([]);
  const [ended, setEnded] = useState(false);
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sc) speak(t.drillSpeech, lang);
  }, [sc, lang, t.drillSpeech]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [lines, ended]);

  function begin(s: Scenario) {
    const first = s.turns[0].line[lang];
    setSc(s);
    setLines([{ role: "scammer", text: first }]);
    setTurn(0);
    setResults([]);
    setEnded(false);
    speak(t.practiceWarning, lang).then(() => speak(first, lang, SCAMMER_VOICE));
  }

  function finish(s: Scenario, res: TurnResult[]) {
    setEnded(true);
    const d = buildDebrief(s, res, lang);
    const parts = [t.hungUp, d.refused ? t.greatJob : t.goodTry];
    if (d.fellFor.length) parts.push(t.fellFor + ": " + d.fellFor.map((id) => SIGNS[id].name[lang] + ". " + SIGNS[id].why[lang]).join(" "));
    speak(parts.join(" "), lang);
  }

  async function reply(raw: string) {
    if (!sc || ended) return;
    const { text } = redactSecrets(raw, t.secretHidden);
    // Hide a code the learner reads out (but keep "1930" visible: that's the right answer).
    const shown = looksLikeSharedCode(raw) && text === raw ? raw.replace(/1\s?9\s?3\s?0/g, "§").replace(/\d/g, "•").replace(/§/g, "1930") : text;
    const newLines: Line[] = [...lines, { role: "user", text: shown }];
    setLines(newLines);
    setBusy(true);
    try {
      const res = await fetch("/api/drill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, scenario: sc.id, turn, reply: raw, history: newLines }),
      });
      const data = (await res.json()) as { label: ReplyLabel; ended: boolean; nextLine: string | null };
      const res2 = [...results, { sign: sc.turns[turn].sign, label: data.label }];
      setResults(res2);
      if (data.ended || !data.nextLine) finish(sc, res2);
      else {
        setLines([...newLines, { role: "scammer", text: data.nextLine }]);
        setTurn(turn + 1);
        speak(data.nextLine, lang, SCAMMER_VOICE);
      }
    } finally {
      setBusy(false);
    }
  }

  function hangUp() {
    if (!sc) return;
    const res2 = [...results, { sign: sc.turns[turn].sign, label: "refuse" as ReplyLabel }];
    setResults(res2);
    finish(sc, res2);
  }

  if (!sc) {
    return (
      <>
        <div className="page-head">
          <h1><span aria-hidden>🎭</span> {t.drillTitle}</h1>
          <p className="lead">{t.drillSpeech}</p>
        </div>
        <p className="banner">🔒 {t.practiceWarning}</p>
        {SCENARIOS.map((s) => (
          <button key={s.id} className="big-btn drill" onClick={() => begin(s)}>
            <span className="icon" aria-hidden>{s.icon}</span>
            <span className="text"><strong>{s.title[lang]}</strong></span>
            <span className="chev" aria-hidden>›</span>
          </button>
        ))}
      </>
    );
  }

  const d = ended ? buildDebrief(sc, results, lang) : null;

  return (
    <>
      <div className="page-head">
        <h1><span aria-hidden>{sc.icon}</span> {sc.title[lang]}</h1>
      </div>
      <p className="banner">🔒 {t.practiceWarning}</p>
      <div className="chat">
        {lines.map((l, i) => (
          <div key={i} className={`bubble ${l.role}`}>
            <span className="who">{l.role === "scammer" ? "🎭 " + t.scammerLabel : "🙂 " + t.youLabel}</span>
            {l.text}
            {l.role === "scammer" && (
              <div><button className="btn ghost replay" onClick={() => speak(l.text, lang, SCAMMER_VOICE)} aria-label={t.hearAgain}>🔊 {t.hearAgain}</button></div>
            )}
          </div>
        ))}
      </div>

      {!ended && (
        <div className="card">
          <p className="progress">{t.yourTurn}</p>
          <MicInput onSubmit={reply} disabled={busy} />
          <button className="btn danger" style={{ width: "100%", marginTop: 12 }} onClick={hangUp} disabled={busy}>📵 {t.endCall}</button>
          {busy && <p className="thinking">…</p>}
        </div>
      )}

      {d && (
        <div className="card" aria-live="polite">
          <div className={`verdict ${d.refused ? "safe" : d.fellFor.length ? "scam" : "unsure"}`}>
            <div className="tag"><span className="icon" aria-hidden>{d.refused ? "🏆" : "💡"}</span>{t.debriefTitle}</div>
            <p className="row">{d.refused ? t.greatJob : t.goodTry}</p>
          </div>
          {d.fellFor.length > 0 && (
            <div className="debrief-block bad">
              <h2>⛔ {t.fellFor}</h2>
              <ul className="list-plain">
                {d.fellFor.map((id) => <li key={id}><strong>{SIGNS[id].name[lang]}</strong><br />{SIGNS[id].why[lang]}</li>)}
              </ul>
            </div>
          )}
          {d.spotted.length > 0 && (
            <div className="debrief-block good">
              <h2>✅ {t.spotted}</h2>
              <ul className="list-plain">{d.spotted.map((id) => <li key={id}>{SIGNS[id].name[lang]}</li>)}</ul>
            </div>
          )}
          <div className="debrief-block info">
            <h2>⚠️ {t.missed}</h2>
            <ul className="list-plain">
              {d.all.map((id) => <li key={id}><strong>{SIGNS[id].name[lang]}</strong> — {SIGNS[id].why[lang]}</li>)}
            </ul>
          </div>
          <div className="btn-row" style={{ marginTop: 16 }}>
            <button className="btn primary" onClick={() => setSc(null)}>{t.tryAnother}</button>
          </div>
        </div>
      )}
      <div ref={endRef} />
    </>
  );
}
