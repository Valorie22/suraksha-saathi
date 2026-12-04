"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import { speak, useListener } from "@/lib/speech";

// Voice navigation: words that open each part, in English, Hindi, Hinglish and Tamil.
const ROUTES: { path: string; words: RegExp }[] = [
  { path: "/help", words: /help|scammed|lost|paid|madad|paise|dhokha ho|मदद|पैसे|धोखा हुआ|उदவி|உதவி|பணம்|ஏமா/i },
  { path: "/drill", words: /practi|drill|abhyas|sikh|अभ्यास|सीख|பயிற்சி/i },
  { path: "/check", words: /check|scam|fraud|message|jaanch|jaach|janch|जाँच|जांच|चेक|धोखा|மோசடி|சோதனை|சோதி/i },
];

export default function Home() {
  const { lang, t } = useLang();
  const router = useRouter();
  const [heard, setHeard] = useState("");
  const { listening, start, stop, supported } = useListener(lang, (text) => {
    setHeard(text);
    const hit = ROUTES.find((r) => r.words.test(text));
    if (hit) router.push(hit.path);
    else speak(t.notUnderstood, lang);
  });

  return (
    <>
      <section>
        <h1>{t.appName}</h1>
        <p className="lead">{t.tagline}</p>
      </section>

      <div className="btn-row">
        <button className="btn ghost" onClick={() => speak(t.homeSpeech, lang)}>
          <span aria-hidden>🔊</span> {t.hearAgain}
        </button>
      </div>

      <Link href="/check" className="big-btn check">
        <span className="icon" aria-hidden>🔍</span>
        <span>
          <strong>{t.btnCheck}</strong>
          <small>{t.btnCheckSub}</small>
        </span>
      </Link>
      <Link href="/help" className="big-btn help">
        <span className="icon" aria-hidden>🆘</span>
        <span>
          <strong>{t.btnHelp}</strong>
          <small>{t.btnHelpSub}</small>
        </span>
      </Link>
      <Link href="/drill" className="big-btn drill">
        <span className="icon" aria-hidden>🎭</span>
        <span>
          <strong>{t.btnDrill}</strong>
          <small>{t.btnDrillSub}</small>
        </span>
      </Link>

      <div className="card">
        <button className={listening ? "mic on" : "mic"} onClick={listening ? stop : start}>
          <span className="mic-icon" aria-hidden>{listening ? "⏹️" : "🎤"}</span>
          <span>{listening ? t.listening : t.tapToSpeak}</span>
        </button>
        <p className="note" style={{ marginTop: 8 }}>{supported ? t.sayWhere : t.micUnsupported}</p>
        {heard && <p className="interim">“{heard}”</p>}
      </div>
    </>
  );
}
