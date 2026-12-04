"use client";
import { speak } from "@/lib/speech";
import { useLang } from "./LangProvider";

export function SpeakButton({ text, pitch }: { text: string; pitch?: number }) {
  const { lang, t } = useLang();
  return (
    <button className="btn ghost" onClick={() => speak(text, lang, { pitch })}>
      <span aria-hidden>🔊</span> {t.hearAgain}
    </button>
  );
}
