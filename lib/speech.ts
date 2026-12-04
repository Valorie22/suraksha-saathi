"use client";
// Voice in and voice out using the browser's built-in Web Speech API.
// Works in Chrome on Android (hi-IN, en-IN, ta-IN). No extra app or server needed.

import { useCallback, useEffect, useRef, useState } from "react";
import { LANGS, type Lang } from "./i18n";

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  cachedVoices = window.speechSynthesis.getVoices();
}
if (typeof window !== "undefined" && window.speechSynthesis) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function pickVoice(code: string) {
  if (!cachedVoices.length) loadVoices();
  const exact = cachedVoices.find((v) => v.lang.replace("_", "-") === code);
  if (exact) return exact;
  const prefix = code.split("-")[0];
  return cachedVoices.find((v) => v.lang.toLowerCase().startsWith(prefix));
}

export function speechSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
}

/** Speak text aloud. Resolves when finished (or immediately if speech is unavailable). */
export function speak(text: string, lang: Lang, opts: { pitch?: number; rate?: number } = {}): Promise<void> {
  return new Promise((resolve) => {
    if (!speechSupported() || !text) return resolve();
    const synth = window.speechSynthesis;
    synth.cancel();
    // Long text is split into sentences: some Android voices stop after ~15 seconds.
    const parts = text.match(/[^.!?।\n]+[.!?।]?/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
    const code = LANGS[lang].speech;
    const voice = pickVoice(code);
    let left = parts.length;
    for (const part of parts) {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = code;
      if (voice) u.voice = voice;
      u.rate = opts.rate ?? 0.92; // a little slower for older listeners
      u.pitch = opts.pitch ?? 1;
      u.onend = u.onerror = () => {
        left -= 1;
        if (left <= 0) resolve();
      };
      synth.speak(u);
    }
  });
}

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: any) => void) | null;
  onerror: ((e: any) => void) | null;
  onend: (() => void) | null;
};

function getRecognitionCtor(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

/** Hook: tap to listen, returns the final transcript through onFinal. */
export function useListener(lang: Lang, onFinal: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [supported, setSupported] = useState(true);
  const recRef = useRef<Recognition | null>(null);
  const finalRef = useRef("");
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  useEffect(() => {
    setSupported(!!getRecognitionCtor());
    return () => recRef.current?.abort();
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setSupported(false);
      return;
    }
    stopSpeaking();
    const rec = new Ctor();
    rec.lang = LANGS[lang].speech;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    finalRef.current = "";
    rec.onresult = (e: any) => {
      let text = "";
      let interimText = "";
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) text += r[0].transcript + " ";
        else interimText += r[0].transcript;
      }
      if (text) finalRef.current = text.trim();
      setInterim(interimText || text);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => {
      setListening(false);
      setInterim("");
      const t = finalRef.current.trim();
      if (t) onFinalRef.current(t);
    };
    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  }, [lang]);

  const stop = useCallback(() => recRef.current?.stop(), []);

  return { listening, interim, supported, start, stop };
}
