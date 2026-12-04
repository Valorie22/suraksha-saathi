// UPI ID and phone number checker (bonus feature). Works offline, no AI needed.
// There is no public database that says who owns a UPI ID, so this never says "safe".
// It spots the tricks scammers use: official-sounding words or bank / police names on a
// personal UPI ID, and "helpline" numbers that come from a message.

import type { Lang } from "./i18n";

export type PayeeRisk = "high" | "medium" | "info" | "official";
export type PayeeReport = { kind: "upi" | "phone"; value: string; risk: PayeeRisk; reasons: string[] };

// Common UPI app endings (PhonePe, Google Pay, Paytm, BHIM, bank apps).
const KNOWN_HANDLES = [
  "ybl", "ibl", "axl", "okaxis", "okicici", "oksbi", "okhdfcbank", "paytm", "ptyes", "ptaxis", "pthdfc", "ptsbi",
  "apl", "yapl", "upi", "sbi", "icici", "hdfcbank", "axisbank", "axisb", "kotak", "kmbl", "ikwik", "freecharge",
  "jupiteraxis", "fbl", "federal", "waaxis", "wahdfcbank", "waicici", "wasbi", "yesbank", "yesbankltd", "idfcbank",
  "idfcfirst", "pnb", "barodampay", "boi", "cnrb", "unionbank", "indianbank", "airtel", "jio", "slice", "naviaxis",
  "superyes", "timecosmos", "abfspay", "dbs", "rbl", "aubank", "equitas", "postbank", "mahb", "uco", "cbin", "iob",
];
const STRONG_WORDS = ["refund", "kyc", "helpdesk", "helpline", "customercare", "custcare", "verify", "verification", "reward", "cashback", "prize", "lottery", "claim", "penalty", "fine", "rbi", "npci", "govt", "government", "official", "unblock", "reactivate", "redeliver", "redelivery"];
const WEAK_WORDS = ["help", "support", "care", "service", "update", "fee", "fees", "charges", "bank", "office", "tax", "gst", "bill", "payment", "desk"];
const BRANDS = ["sbi", "hdfc", "icici", "axis", "kotak", "pnb", "canara", "baroda", "amazon", "flipkart", "paytm", "phonepe", "gpay", "googlepay", "irctc", "indiapost", "bluedart", "fedex", "dhl", "delhivery", "bijli", "electricity", "jio", "airtel", "lic", "uidai", "aadhaar", "aadhar", "epfo", "incometax", "whatsapp"];
const POLICE = ["police", "cbi", "cybercell", "cyber", "court", "narcotics", "ncb", "customs", "crime", "warrant", "arrest", "trai", "enforcement"];

type L = Record<Lang, string>;
const R: Record<string, L> = {
  strong: {
    en: "It uses words like refund, KYC or helpdesk. Banks and companies never ask you to pay such a UPI ID.",
    hi: "इसमें रिफ़ंड, KYC या हेल्पडेस्क जैसे शब्द हैं। बैंक और कंपनियाँ कभी ऐसी UPI ID पर पैसे नहीं माँगतीं।",
    ta: "இதில் ரீஃபண்ட், KYC அல்லது ஹெல்ப்டெஸ்க் போன்ற சொற்கள் உள்ளன. வங்கிகளும் நிறுவனங்களும் இப்படிப்பட்ட UPI ID-க்கு பணம் கேட்காது.",
  },
  weak: {
    en: "It uses words like help, support or fee to look official.",
    hi: "इसमें हेल्प, सपोर्ट या फ़ीस जैसे शब्द हैं ताकि यह असली लगे।",
    ta: "அதிகாரப்பூர்வமாகத் தோன்ற ஹெல்ப், சப்போர்ட் அல்லது கட்டணம் போன்ற சொற்கள் உள்ளன.",
  },
  brand: {
    en: "It uses a bank or company name, but on a personal UPI app ID. Real companies don't take payments like this.",
    hi: "इसमें बैंक या कंपनी का नाम है, पर यह किसी की निजी UPI ID है। असली कंपनियाँ ऐसे पैसे नहीं लेतीं।",
    ta: "இதில் வங்கி அல்லது நிறுவனப் பெயர் உள்ளது, ஆனால் இது ஒருவரின் தனிப்பட்ட UPI ID. உண்மையான நிறுவனங்கள் இப்படிப் பணம் பெறாது.",
  },
  police: {
    en: "It uses police or court words. Police and courts never collect fines or 'verification money' by UPI.",
    hi: "इसमें पुलिस या कोर्ट के शब्द हैं। पुलिस और कोर्ट कभी UPI से जुर्माना या 'जाँच के पैसे' नहीं लेते।",
    ta: "இதில் காவல் அல்லது நீதிமன்றச் சொற்கள் உள்ளன. காவல்துறையும் நீதிமன்றமும் UPI மூலம் அபராதம் அல்லது 'சரிபார்ப்புப் பணம்' வாங்காது.",
  },
  oddHandle: {
    en: "The part after @ is not a common UPI app.",
    hi: "@ के बाद वाला हिस्सा किसी जाने-माने UPI ऐप का नहीं है।",
    ta: "@ க்குப் பிறகு உள்ள பகுதி பொதுவான UPI செயலியினுடையது அல்ல.",
  },
  random: {
    en: "It looks like random letters and numbers.",
    hi: "यह बेतरतीब अक्षरों और नंबरों जैसा लगता है।",
    ta: "இது ஏதோ எழுத்துகளும் எண்களும் கலந்தது போல் தெரிகிறது.",
  },
  unknownUpi: {
    en: "I can't tell who owns this UPI ID. Only pay people you know.",
    hi: "यह UPI ID किसकी है, मैं नहीं बता सकता। सिर्फ़ जान-पहचान वालों को पैसे भेजें।",
    ta: "இந்த UPI ID யாருடையது என்று சொல்ல முடியாது. தெரிந்தவர்களுக்கு மட்டும் பணம் அனுப்புங்கள்.",
  },
  mobile: {
    en: "Never call a 'bank' or 'helpline' number from a message. Use the number on your card or passbook.",
    hi: "मैसेज में आए 'बैंक' या 'हेल्पलाइन' नंबर पर कभी कॉल न करें। कार्ड या पासबुक वाला नंबर इस्तेमाल करें।",
    ta: "மெசேஜில் வந்த 'வங்கி' அல்லது 'உதவி' எண்ணை ஒருபோதும் அழைக்காதீர்கள். கார்டு அல்லது பாஸ்புக் எண்ணைப் பயன்படுத்துங்கள்.",
  },
  tollfree: {
    en: "It looks like an official toll-free number, but scammers make fake ones too. Use the number on your card or passbook.",
    hi: "यह असली टोल-फ़्री नंबर जैसा दिखता है, पर धोखेबाज़ भी नकली बनाते हैं। कार्ड या पासबुक वाला नंबर इस्तेमाल करें।",
    ta: "இது அதிகாரப்பூர்வ இலவச எண் போல் தெரிகிறது, ஆனால் மோசடிக்காரர்களும் போலி எண்கள் வைப்பார்கள். கார்டு அல்லது பாஸ்புக் எண்ணைப் பயன்படுத்துங்கள்.",
  },
  helpline1930: {
    en: "1930 is the real government cyber fraud helpline.",
    hi: "1930 सरकार की असली साइबर धोखाधड़ी हेल्पलाइन है।",
    ta: "1930 அரசின் உண்மையான சைபர் மோசடி உதவி எண்.",
  },
};

export const PAYEE_RULE: L = {
  en: "You never need to pay, scan or enter your PIN to receive money. Before paying anyone, call them on a number you already know.",
  hi: "पैसे पाने के लिए कभी पैसे भेजने, स्कैन करने या PIN डालने की ज़रूरत नहीं होती। किसी को पैसे भेजने से पहले उसे उस नंबर पर कॉल करें जो आपको पहले से पता है।",
  ta: "பணம் பெற ஒருபோதும் பணம் அனுப்பவோ, ஸ்கேன் செய்யவோ, PIN போடவோ தேவையில்லை. யாருக்கும் பணம் அனுப்பும் முன், உங்களுக்கு ஏற்கனவே தெரிந்த எண்ணில் அவர்களை அழையுங்கள்.",
};

// name@handle with no dot after the handle (so emails like a@gmail.com are not matched).
const UPI_RE = /(?<![\w.@-])([a-z0-9][a-z0-9._-]{1,63})@([a-z][a-z0-9]{1,24})(?![\w@]|\.[a-z])/gi;
// Indian mobile numbers (optionally +91 / 0) and 1800 / 1860 toll-free numbers, plus 1930.
const PHONE_RE = /(?<![\d])(?:\+?91[\s-]?|0)?([6-9]\d{2}[\s-]?\d{3}[\s-]?\d{4})(?!\d)|(?<![\d])(1[89]00[\s-]?\d{3}[\s-]?\d{3,4})(?!\d)|(?<![\d])(1930)(?!\d)/g;

// Short words (sbi, lic, jio, fee…) must start a word part, so names like "alice" don't match "lic".
function hasAny(local: string, words: string[]) {
  const plain = local.replace(/[^a-z]/g, "");
  const parts = local.split(/[^a-z]+/).filter(Boolean);
  return words.some((w) => (w.length <= 3 ? parts.some((p) => p.startsWith(w)) : plain.includes(w)));
}

export function checkUpi(id: string, lang: Lang): PayeeReport {
  const [local, handle] = id.toLowerCase().split("@");
  const plain = local.replace(/[^a-z]/g, "");
  const reasons: string[] = [];
  let risk: PayeeRisk = "info";
  const bump = (r: PayeeRisk) => {
    const order: PayeeRisk[] = ["info", "medium", "high"];
    if (order.indexOf(r) > order.indexOf(risk)) risk = r;
  };
  if (hasAny(local, POLICE)) { reasons.push(R.police[lang]); bump("high"); }
  if (hasAny(local, STRONG_WORDS)) { reasons.push(R.strong[lang]); bump("high"); }
  else if (hasAny(local, WEAK_WORDS)) { reasons.push(R.weak[lang]); bump("medium"); }
  if (hasAny(local, BRANDS)) { reasons.push(R.brand[lang]); bump("high"); }
  if (!KNOWN_HANDLES.includes(handle)) { reasons.push(R.oddHandle[lang]); bump("medium"); }
  if ((local.match(/\d/g) ?? []).length >= 6 || /[bcdfghjklmnpqrstvwxz]{6,}/.test(plain)) { reasons.push(R.random[lang]); bump("medium"); }
  reasons.push(R.unknownUpi[lang]);
  return { kind: "upi", value: id, risk, reasons };
}

export function checkPhone(raw: string, lang: Lang): PayeeReport {
  const digits = raw.replace(/\D/g, "");
  if (digits === "1930") return { kind: "phone", value: "1930", risk: "official", reasons: [R.helpline1930[lang]] };
  if (/^1[89]00/.test(digits)) return { kind: "phone", value: raw.trim(), risk: "medium", reasons: [R.tollfree[lang]] };
  return { kind: "phone", value: raw.trim(), risk: "medium", reasons: [R.mobile[lang]] };
}

/** Find and check every UPI ID and phone number in a piece of text (max 5). */
export function checkPayees(text: string, lang: Lang): PayeeReport[] {
  const out: PayeeReport[] = [];
  const seen = new Set<string>();
  for (const m of text.matchAll(UPI_RE)) {
    const id = `${m[1]}@${m[2]}`.toLowerCase();
    if (!seen.has(id)) { seen.add(id); out.push(checkUpi(id, lang)); }
  }
  for (const m of text.matchAll(PHONE_RE)) {
    const raw = m[1] ?? m[2] ?? m[3];
    const key = raw.replace(/\D/g, "");
    if (!seen.has(key)) { seen.add(key); out.push(checkPhone(raw, lang)); }
  }
  return out.slice(0, 5);
}
