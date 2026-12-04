// Safety layer. Every piece of AI text passes through here before the user sees or hears it.
// Rules (from the track brief):
//  1. Never ask for an OTP, PIN, CVV, password, or full card / account number.
//  2. Never tell the user to install an app, share their screen, or move money.
//  3. Point only to official help: 1930, cybercrime.gov.in, or the bank's official number.

import type { Lang } from "./i18n";

const SECRET = /\b(otp|o\.t\.p|one[- ]time password|pin|m-?pin|upi pin|atm pin|cvv|password|passcode|card number|account number|full card|full account)\b|ओटीपी|पिन|पासवर्ड|कार्ड नंबर|खाता संख्या|अकाउंट नंबर|ஓடிபி|பின் எண்|கடவுச்சொல்|கார்டு எண்|கணக்கு எண்/i;
const ASK = /\b(share|tell|give|send|enter|type|provide|say|read out|confirm|batao|bataiye|bataye|bolo|boliye|dijiye|do|bhejo|bhejiye|daalo|dalo)\b|बताएँ|बताइए|बताओ|बोलिए|दीजिए|भेजिए|डालिए|சொல்லுங்கள்|கொடுங்கள்|அனுப்புங்கள்|பகிருங்கள்/i;
const INSTALL = /\b(install|download)\b.{0,30}\b(app|apk|anydesk|teamviewer|quick ?support|rustdesk|software)\b|\b(anydesk|teamviewer|quick ?support|rustdesk)\b|screen ?shar|स्क्रीन शेयर|ऐप डाउनलोड|ऐप इंस्टॉल|திரையைப் பகிர|செயலியை நிறுவ/i;
const MOVE_MONEY = /\b(transfer|send|move|pay|deposit)\b.{0,30}\b(money|amount|funds|rupees|rs\.?|₹|safe account|rbi account)\b|\bsafe account\b|पैसे (भेज|ट्रांसफर|जमा)|सुरक्षित खाते|பணத்தை (அனுப்ப|மாற்ற)|பாதுகாப்பான கணக்கு/i;
const NEGATION = /\b(never|don'?t|do not|not|no one|nobody|mat|nahi|nahin|na kare|avoid|without)\b|कभी नहीं|कभी न|मत|नहीं|न दें|न बताएँ|ஒருபோதும்|வேண்டாம்|கூடாது|சொல்லாதீர்கள்|கொடுக்காதீர்கள்|மாட்டா/i;

// A question about what the SCAMMER did ("Did they ask for your OTP?") is not a request. Allow it.
const REPORTED = /\b(did|have|has|were|was) (they|he|she|the caller|anyone|someone|somebody)\b|\b(they|he|she|caller|scammer|someone) (asked|told|wanted|said|tried)\b|उन्होंने|उसने|क्या .{0,30}(माँगा|माँगे|कहा)|கேட்டார்களா|சொன்னார்களா|அவர்கள்/i;

// Phone numbers: anything that looks like a phone number except 1930.
const PHONE = /(\+?91[\s-]?)?(?<!\d)[6-9]\d{2}[\s-]?\d{3}[\s-]?\d{4}(?!\d)|\b1[89]00[\s-]?\d{3}[\s-]?\d{3,4}\b/g;
const URL_RE = /\b((?:https?:\/\/|www\.)[^\s<>"')]+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|in|net|org|xyz|top|info|live|link|click|online|site|shop|co|io|me|cc|tk|ml|ga|cf|gq|buzz|icu|vip|app|ly|gl|at|gd)(?:\/[^\s<>"')]*)?)/gi;
const OFFICIAL_URL = /^(https?:\/\/)?(www\.)?cybercrime\.gov\.in(\/.*)?$/i;

const SAFE_LINE: Record<Lang, string> = {
  en: "Never share your OTP, PIN or password with anyone.",
  hi: "अपना OTP, PIN या पासवर्ड कभी किसी को न बताएँ।",
  ta: "உங்கள் OTP, PIN அல்லது கடவுச்சொல்லை யாரிடமும் சொல்லாதீர்கள்.",
};
const SAFE_APP: Record<Lang, string> = {
  en: "Do not install any app or share your screen if someone asks.",
  hi: "कोई कहे तो भी कोई ऐप न डालें और स्क्रीन शेयर न करें।",
  ta: "யாராவது கேட்டாலும் எந்தச் செயலியையும் நிறுவாதீர்கள், திரையைப் பகிராதீர்கள்.",
};
const SAFE_MONEY: Record<Lang, string> = {
  en: "Do not send money to anyone who asks on a call or message.",
  hi: "कॉल या मैसेज पर माँगने वाले किसी को पैसे न भेजें।",
  ta: "அழைப்பிலோ மெசேஜிலோ கேட்பவருக்குப் பணம் அனுப்பாதீர்கள்.",
};

const PHONE_WORD: Record<Lang, string> = {
  en: "the official number on your card or passbook",
  hi: "कार्ड या पासबुक पर लिखा आधिकारिक नंबर",
  ta: "கார்டு அல்லது பாஸ்புக்கில் உள்ள அதிகாரப்பூர்வ எண்",
};
const LINK_WORD: Record<Lang, string> = { en: "[link removed]", hi: "[लिंक हटाया]", ta: "[இணைப்பு நீக்கப்பட்டது]" };

function splitSentences(text: string) {
  return text.match(/[^.!?।\n]+[.!?।]?\s*/g) ?? [text];
}

export type SafetyResult = { text: string; changed: boolean; flags: string[] };

/**
 * Clean AI text for the helper voice (scam check, victim help, debrief).
 * Drops sentences that break a rule (unless they are clearly a warning, e.g. "never share your OTP"),
 * and removes phone numbers and links other than 1930 and cybercrime.gov.in.
 */
export function sanitizeHelperText(input: string, lang: Lang): SafetyResult {
  const flags: string[] = [];
  const out: string[] = [];
  const added = new Set<string>();
  for (const s of splitSentences(input)) {
    const negated = NEGATION.test(s) || REPORTED.test(s);
    let replacement: string | null = null;
    if (SECRET.test(s) && ASK.test(s) && !negated) {
      flags.push("asked_secret");
      replacement = SAFE_LINE[lang];
    } else if (INSTALL.test(s) && !negated) {
      flags.push("install_or_screen");
      replacement = SAFE_APP[lang];
    } else if (MOVE_MONEY.test(s) && !negated) {
      flags.push("move_money");
      replacement = SAFE_MONEY[lang];
    }
    if (replacement) {
      if (!added.has(replacement)) out.push(replacement + " ");
      added.add(replacement);
    } else out.push(s);
  }
  let text = out.join("").trim();
  text = stripContacts(text, flags, LINK_WORD[lang], PHONE_WORD[lang]);
  return { text, changed: flags.length > 0, flags };
}

/** For pretend-scammer lines in the drill: the "scammer" may ask for an OTP (that is the lesson),
 * but must never contain a real phone number or a clickable link. */
export function sanitizeScammerText(input: string): SafetyResult {
  const flags: string[] = [];
  const text = stripContacts(input, flags, "[fake link]", "[fake number]");
  return { text, changed: flags.length > 0, flags };
}

function stripContacts(text: string, flags: string[], linkWord: string, phoneWord: string) {
  let t = text.replace(PHONE, (m) => {
    if (m.replace(/\D/g, "") === "1930") return m;
    flags.push("phone_removed");
    return phoneWord;
  });
  t = t.replace(URL_RE, (m) => {
    if (OFFICIAL_URL.test(m)) return m;
    flags.push("link_removed");
    return linkWord;
  });
  return t;
}

/** Hide secrets the user may have typed or said (OTP, card or account numbers) before anything
 * is sent to the AI or shown back. */
export function redactSecrets(input: string, hidden = "[number hidden]"): { text: string; found: boolean } {
  let found = false;
  let t = input.replace(/\b(?:\d[ -]?){12,19}\b/g, () => {
    found = true;
    return hidden;
  });
  // 4-8 digit codes near OTP / PIN / CVV words.
  t = t.replace(/((?:otp|pin|cvv|code|password|ओटीपी|पिन|ஓடிபி|பின்)[^\d]{0,20})(\d[\d ]{2,9}\d)/gi, (_m, a) => {
    found = true;
    return a + hidden;
  });
  return { text: t, found };
}

/** True if the user is saying out a code (in the drill this means they "shared the OTP"). */
export function looksLikeSharedCode(input: string) {
  // "I will call 1930" is the right answer, not a shared code.
  const text = input.replace(/1\s?9\s?3\s?0/g, " ");
  const digits = text.replace(/[^\d]/g, "");
  return /(\d[\s-]?){4,8}/.test(text) && digits.length >= 4 && digits.length <= 8;
}
