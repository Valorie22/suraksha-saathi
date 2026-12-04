"use client";
// Voice notes and call recordings.
// Any audio the phone can play (WhatsApp .opus/.ogg, .m4a, .mp3, or a recording made in the app)
// is converted in the browser to a small 16 kHz mono WAV, which the AI understands reliably.
// Only the first 90 seconds are kept, so uploads stay small and fast on slow networks.

export const MAX_SECONDS = 90;
const RATE = 16000;

export type AudioClip = { mime: string; base64: string; url: string; seconds: number; trimmed: boolean };

export async function toClip(blob: Blob): Promise<AudioClip> {
  const Ctx = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext;
  const ctx = new Ctx();
  let decoded: AudioBuffer;
  try {
    decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
  } finally {
    ctx.close();
  }
  const seconds = Math.min(decoded.duration, MAX_SECONDS);
  const length = Math.max(1, Math.ceil(seconds * RATE));
  // Mix down to mono and resample to 16 kHz.
  const off = new OfflineAudioContext(1, length, RATE);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start(0);
  const rendered = await off.startRendering();
  const wav = encodeWav(rendered.getChannelData(0), RATE);
  return {
    mime: "audio/wav",
    base64: await blobToBase64(wav),
    url: URL.createObjectURL(wav),
    seconds: Math.round(seconds),
    trimmed: decoded.duration > MAX_SECONDS + 0.5,
  };
}

function encodeWav(samples: Float32Array, rate: number): Blob {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buf], { type: "audio/wav" });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

/** Record from the microphone (for example a call on speaker). Stops by itself after MAX_SECONDS. */
export async function startRecording(onStop: (blob: Blob) => void) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream);
  const chunks: BlobPart[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.onstop = () => {
    stream.getTracks().forEach((t) => t.stop());
    onStop(new Blob(chunks, { type: rec.mimeType || "audio/webm" }));
  };
  rec.start();
  const timer = setTimeout(() => rec.state === "recording" && rec.stop(), MAX_SECONDS * 1000);
  return () => {
    clearTimeout(timer);
    if (rec.state === "recording") rec.stop();
  };
}
