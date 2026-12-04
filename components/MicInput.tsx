"use client";
import { useState } from "react";
import { useListener } from "@/lib/speech";
import { useLang } from "./LangProvider";

/** Big mic button (voice first) with an optional text box (for people who prefer typing). */
export function MicInput({
  onSubmit,
  placeholder,
  disabled,
  multiline,
  autoSubmit = true,
}: {
  onSubmit: (text: string) => void;
  placeholder?: string;
  disabled?: boolean;
  multiline?: boolean;
  autoSubmit?: boolean;
}) {
  const { lang, t } = useLang();
  const [text, setText] = useState("");
  const { listening, interim, supported, start, stop } = useListener(lang, (heard) => {
    if (autoSubmit) onSubmit(heard);
    else setText((old) => (old ? old + " " : "") + heard);
  });

  const submit = () => {
    const v = text.trim();
    if (!v) return;
    onSubmit(v);
    setText("");
  };

  return (
    <div className="mic-input">
      <button
        className={listening ? "mic on" : "mic"}
        onClick={listening ? stop : start}
        disabled={disabled}
        aria-label={listening ? t.listening : t.tapToSpeak}
      >
        <span className="mic-icon" aria-hidden>
          {listening ? "⏹️" : "🎤"}
        </span>
        <span>{listening ? t.listening : t.tapToSpeak}</span>
      </button>
      {listening && interim && <p className="interim">“{interim}”</p>}
      {!supported && <p className="note">{t.micUnsupported}</p>}
      <div className="divider">{t.orType}</div>
      <div className={multiline ? "type-row stack" : "type-row"}>
        {multiline ? (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={placeholder ?? t.typeHere}
            rows={4}
            disabled={disabled}
            aria-label={placeholder ?? t.typeHere}
          />
        ) : (
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder={placeholder ?? t.typeHere}
            disabled={disabled}
            aria-label={placeholder ?? t.typeHere}
          />
        )}
        <button className={multiline ? "btn primary block" : "btn primary"} onClick={submit} disabled={disabled || !text.trim()}>
          {t.send} <span aria-hidden>➤</span>
        </button>
      </div>
    </div>
  );
}
