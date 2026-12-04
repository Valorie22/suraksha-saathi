// Part B: victim help. Fixed, calm questions (one at a time), simple fact extraction,
// and a complaint summary the user can read out on the 1930 call or share with family.
import type { Lang } from "./i18n";

export type FieldId = "what" | "when" | "amount" | "method" | "toWhom" | "txn" | "bank" | "contact";
export const FIELD_ORDER: FieldId[] = ["what", "when", "amount", "method", "toWhom", "txn", "bank", "contact"];
export type Facts = Partial<Record<FieldId, string>>;

export const QUESTIONS: Record<Lang, Record<FieldId, string>> = {
  en: {
    what: "Tell me in your own words: what happened?",
    when: "When did it happen? For example: 10 minutes ago, or this morning.",
    amount: "How much money went? Say none if no money went.",
    method: "How did the money go? UPI, card, net banking, or something else?",
    toWhom: "Where did the money go? Tell me the UPI ID, phone number or name they used, if you have it.",
    txn: "Do you have the transaction ID or UTR number from your payment message? Say no if you don't.",
    bank: "Which bank is your account in?",
    contact: "How did they contact you? Phone call, WhatsApp, SMS, or a link?",
  },
  hi: {
    what: "अपने शब्दों में बताइए: क्या हुआ?",
    when: "यह कब हुआ? जैसे: 10 मिनट पहले, या आज सुबह।",
    amount: "कितने पैसे गए? कोई पैसा नहीं गया तो बोलिए: कोई नहीं।",
    method: "पैसे कैसे गए? UPI, कार्ड, नेट बैंकिंग, या कुछ और?",
    toWhom: "पैसे कहाँ गए? उनकी UPI ID, फ़ोन नंबर या नाम बताइए, अगर पता हो।",
    txn: "क्या पेमेंट मैसेज में ट्रांज़ैक्शन ID या UTR नंबर है? नहीं है तो बोलिए: नहीं।",
    bank: "आपका खाता किस बैंक में है?",
    contact: "उन्होंने आपसे कैसे संपर्क किया? फ़ोन कॉल, WhatsApp, SMS, या लिंक?",
  },
  ta: {
    what: "உங்கள் வார்த்தைகளில் சொல்லுங்கள்: என்ன நடந்தது?",
    when: "இது எப்போது நடந்தது? உதாரணம்: 10 நிமிடம் முன்பு, அல்லது இன்று காலை.",
    amount: "எவ்வளவு பணம் போனது? பணம் போகவில்லை என்றால் இல்லை என்று சொல்லுங்கள்.",
    method: "பணம் எப்படிப் போனது? UPI, கார்டு, நெட் பேங்கிங், அல்லது வேறு?",
    toWhom: "பணம் எங்கே போனது? அவர்கள் பயன்படுத்திய UPI ID, போன் எண் அல்லது பெயர் தெரிந்தால் சொல்லுங்கள்.",
    txn: "பணம் அனுப்பிய மெசேஜில் பரிவர்த்தனை எண் அல்லது UTR எண் உள்ளதா? இல்லை என்றால் இல்லை என்று சொல்லுங்கள்.",
    bank: "உங்கள் கணக்கு எந்த வங்கியில் உள்ளது?",
    contact: "அவர்கள் உங்களை எப்படித் தொடர்பு கொண்டார்கள்? போன் அழைப்பு, WhatsApp, SMS, அல்லது இணைப்பு?",
  },
};

export const CHIPS: Partial<Record<FieldId, Record<Lang, string[]>>> = {
  method: {
    en: ["UPI", "Card", "Net banking", "Other"],
    hi: ["UPI", "कार्ड", "नेट बैंकिंग", "कुछ और"],
    ta: ["UPI", "கார்டு", "நெட் பேங்கிங்", "வேறு"],
  },
  contact: {
    en: ["Phone call", "WhatsApp", "SMS", "Link"],
    hi: ["फ़ोन कॉल", "WhatsApp", "SMS", "लिंक"],
    ta: ["போன் அழைப்பு", "WhatsApp", "SMS", "இணைப்பு"],
  },
  amount: { en: ["None"], hi: ["कोई नहीं"], ta: ["இல்லை"] },
  txn: { en: ["No"], hi: ["नहीं"], ta: ["இல்லை"] },
};

const LABELS: Record<Lang, Record<FieldId | "title" | "reported" | "steps", string>> = {
  en: { title: "CYBER FRAUD COMPLAINT", reported: "Date of this note", what: "What happened", when: "When", amount: "Money lost", method: "Paid by", toWhom: "Money went to (scammer's ID / number)", txn: "Transaction ID / UTR", bank: "My bank", contact: "How they contacted me", steps: "Next: call 1930 and the bank (number on card/passbook). Report at cybercrime.gov.in" },
  hi: { title: "साइबर धोखाधड़ी शिकायत", reported: "यह नोट बना", what: "क्या हुआ", when: "कब", amount: "कितने पैसे गए", method: "कैसे भेजे", toWhom: "पैसे किसे गए (धोखेबाज़ की ID / नंबर)", txn: "ट्रांज़ैक्शन ID / UTR", bank: "मेरा बैंक", contact: "उन्होंने कैसे संपर्क किया", steps: "आगे: 1930 और बैंक (कार्ड/पासबुक वाला नंबर) को कॉल करें। cybercrime.gov.in पर शिकायत करें" },
  ta: { title: "சைபர் மோசடி புகார்", reported: "இந்தக் குறிப்பின் தேதி", what: "என்ன நடந்தது", when: "எப்போது", amount: "இழந்த பணம்", method: "செலுத்திய முறை", toWhom: "பணம் போனது (மோசடிக்காரரின் ID / எண்)", txn: "பரிவர்த்தனை எண் / UTR", bank: "என் வங்கி", contact: "தொடர்பு கொண்ட விதம்", steps: "அடுத்து: 1930 மற்றும் வங்கியை (கார்டு/பாஸ்புக் எண்) அழையுங்கள். cybercrime.gov.in இல் புகார் செய்யுங்கள்" },
};

const BANKS = /\b(sbi|state bank|hdfc|icici|axis|kotak|pnb|punjab national|canara|bank of baroda|bob|union bank|indian bank|indian overseas|iob|yes bank|idfc|indusind|federal|bank of india|central bank|uco|post office|ippb|paytm payments)\b/i;

/** Pull facts out of a free answer. Only what is clearly said; nothing is guessed. */
export function extractFacts(text: string): Facts {
  const f: Facts = {};
  const amt = text.match(/(?:₹|rs\.?|inr)\s?([\d,]+(?:\.\d+)?)|([\d,]+(?:\.\d+)?)\s?(?:rupees?|rupaye|rupay|rs\b|रुपये|रुपए|रूपए|ரூபாய்)/i);
  if (amt) f.amount = "₹" + (amt[1] || amt[2]);
  const when = text.match(/(\d+|ek|do|das|one|two|five|ten|half an?)\s?(minutes?|mins?|hours?|hrs?|ghante?|घंटे|घंटा|मिनट|நிமிடம்|நிமிடங்கள்|மணி நேரம்)\s?(ago|pehle|before|पहले|முன்பு|முன்)/i)
    ?? text.match(/\b(today|yesterday|this morning|last night|aaj|kal)\b|आज|कल|सुबह|இன்று|நேற்று/i);
  if (when) f.when = when[0];
  const method = text.match(/\b(upi|phone ?pe|g ?pay|google pay|paytm|bhim|qr|net ?banking|debit card|credit card|card|neft|imps|rtgs)\b|कार्ड|यूपीआई|கார்டு/i);
  if (method) f.method = method[0].replace(/\b\w/g, (c) => c.toUpperCase());
  const upi = text.match(/\b[\w.-]{2,}@[a-z]{2,}\b/i);
  if (upi) f.toWhom = upi[0];
  const utr = text.match(/\b(?:utr|transaction id|txn id|ref(?:erence)? no)\D{0,6}([a-z0-9]{8,22})/i);
  if (utr) f.txn = utr[1];
  const bank = text.match(BANKS);
  if (bank) f.bank = bank[0].toUpperCase();
  const contact = text.match(/\b(whats ?app|sms|text message|video call|phone call|call|link)\b|व्हाट्सएप|कॉल|मैसेज|लिंक|அழைப்பு|இணைப்பு/i);
  if (contact) f.contact = contact[0];
  return f;
}

export function buildSummary(facts: Facts, lang: Lang, notGiven: string, now = new Date()) {
  const L = LABELS[lang];
  const date = now.toLocaleString(lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "ta-IN", { dateStyle: "medium", timeStyle: "short" });
  const lines = [`${L.title}`, `${L.reported}: ${date}`, ""];
  for (const id of FIELD_ORDER) lines.push(`${L[id]}: ${facts[id]?.trim() || notGiven}`);
  lines.push("", L.steps);
  return lines.join("\n");
}

/** Short version for reading aloud (skips the unknown fields). */
export function spokenSummary(facts: Facts, lang: Lang) {
  const L = LABELS[lang];
  return FIELD_ORDER.filter((id) => facts[id]?.trim())
    .map((id) => `${L[id]}: ${facts[id]}.`)
    .join(" ") + " " + L.steps + ".";
}
