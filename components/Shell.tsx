"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LANGS, LANG_ORDER } from "@/lib/i18n";
import { stopSpeaking } from "@/lib/speech";
import { useLang } from "./LangProvider";

export function Shell({ children }: { children: React.ReactNode }) {
  const { lang, setLang, t } = useLang();
  const path = usePathname();
  return (
    <div className="shell">
      <header className="topbar">
        {path !== "/" ? (
          <Link href="/" className="home-link" onClick={stopSpeaking} aria-label={t.home}>
            <span aria-hidden>🏠</span> {t.home}
          </Link>
        ) : (
          <span className="brand">
            <span className="logo" aria-hidden>🛡️</span>
            <span className="name">{t.appName.split(" ").map((w, i) => <span key={i} style={{ display: "block" }}>{w}</span>)}</span>
          </span>
        )}
        <div className="lang-toggle" role="group" aria-label="Language">
          {LANG_ORDER.map((l) => (
            <button
              key={l}
              className={l === lang ? "lang on" : "lang"}
              aria-pressed={l === lang}
              onClick={() => {
                stopSpeaking();
                setLang(l);
              }}
            >
              {LANGS[l].label}
            </button>
          ))}
        </div>
      </header>
      <main className="content">{children}</main>
      <footer className="sos">
        <a href="tel:1930" className="sos-btn">
          <span className="phone" aria-hidden>📞</span>
          <span>
            <strong>{t.call1930}</strong>
            <small>{t.call1930Sub}</small>
          </span>
        </a>
      </footer>
    </div>
  );
}
