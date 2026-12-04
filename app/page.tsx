"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import { speak, useListener } from "@/lib/speech";

// Voice navigation: words that open each part, in English, Hindi, Hinglish and Tamil.
const ROUTES: { path: string; words: RegExp }[] = [
  { path: "/help", words: /help|scammed|lost|paid|madad|paise|dhokha ho|मदद|पैसे|धोखा हुआ|உதவி|பணம்|ஏமா/i },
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

  const menu = [
    { href: "/check", cls: "check", icon: "🔍", title: t.btnCheck, sub: t.btnCheckSub },
    { href: "/help", cls: "help", icon: "🆘", title: t.btnHelp, sub: t.btnHelpSub },
    { href: "/drill", cls: "drill", icon: "🎭", title: t.btnDrill, sub: t.btnDrillSub },
  ];

  return (
    <>
      {/* Voice first: the mic is the biggest thing on the screen. */}
      <section className="hero">
        <p className="greet">{t.greet}</p>
        <p className="lead">{t.tagline}</p>
        <button
          className={listening ? "mic-hero on" : "mic-hero"}
          onClick={listening ? stop : start}
          aria-label={listening ? t.listening : t.tapToSpeak}
        >
          <span aria-hidden>{listening ? "⏹️" : "🎤"}</span>
        </button>
        <p className="mic-caption">{listening ? t.listening : t.tapToSpeak}</p>
        <p className="note">{supported ? t.sayWhere : t.micUnsupported}</p>
        {heard && <p className="heard">“{heard}”</p>}
        <button className="btn ghost" onClick={() => speak(t.homeSpeech, lang)}>
          <span aria-hidden>🔊</span> {t.listen}
        </button>
      </section>

      <p className="section-label">{t.orChoose}</p>
      {menu.map((m) => (
        <Link key={m.href} href={m.href} className={`big-btn ${m.cls}`}>
          <span className="icon" aria-hidden>{m.icon}</span>
          <span className="text">
            <strong>{m.title}</strong>
            <small>{m.sub}</small>
          </span>
          <span className="chev" aria-hidden>›</span>
        </Link>
      ))}
    </>
  );
}
