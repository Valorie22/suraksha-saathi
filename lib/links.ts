// Link checker (bonus feature). Works offline, no AI needed.
// Looks for the tricks scam links use: short links, look-alike bank / brand names,
// cheap domain endings, raw IP addresses, and missing https.

import type { Lang } from "./i18n";

export type LinkRisk = "high" | "medium" | "low";
export type LinkReport = { url: string; host: string; risk: LinkRisk; reasons: string[] };

const SHORTENERS = ["bit.ly", "tinyurl.com", "t.ly", "cutt.ly", "is.gd", "rb.gy", "shorturl.at", "goo.gl", "tiny.cc", "s.id", "ow.ly", "rebrand.ly", "t.co", "shorte.st", "bitly.com", "v.gd", "clck.ru"];
const RISKY_TLDS = ["xyz", "top", "live", "info", "click", "link", "online", "site", "shop", "buzz", "rest", "icu", "cfd", "sbs", "vip", "cc", "tk", "ml", "ga", "cf", "gq", "work", "support", "loan", "win", "bid", "monster", "quest", "lol"];
const BRANDS = ["sbi", "hdfc", "icici", "axis", "kotak", "pnb", "canara", "bankofbaroda", "paytm", "phonepe", "gpay", "googlepay", "bhim", "npci", "amazon", "flipkart", "indiapost", "bluedart", "delhivery", "dtdc", "fedex", "irctc", "uidai", "aadhaar", "aadhar", "incometax", "epfo", "kyc", "rbi", "police", "cbi", "customs", "parivahan", "echallan", "challan", "electricity", "bijli", "lic", "whatsapp", "jio", "airtel"];
const OFFICIAL = ["sbi.co.in", "onlinesbi.sbi", "sbi.bank.in", "hdfcbank.com", "icicibank.com", "axisbank.com", "kotak.com", "pnbindia.in", "canarabank.com", "bankofbaroda.in", "paytm.com", "phonepe.com", "pay.google.com", "bhimupi.org.in", "npci.org.in", "amazon.in", "amazon.com", "flipkart.com", "indiapost.gov.in", "bluedart.com", "delhivery.com", "dtdc.in", "fedex.com", "irctc.co.in", "uidai.gov.in", "incometax.gov.in", "epfindia.gov.in", "rbi.org.in", "parivahan.gov.in", "licindia.in", "whatsapp.com", "jio.com", "airtel.in", "cybercrime.gov.in", "sancharsaathi.gov.in"];

const REASONS: Record<string, Record<Lang, string>> = {
  shortener: { en: "It is a short link that hides the real website.", hi: "यह छोटा लिंक है, असली वेबसाइट छिपाता है।", ta: "இது உண்மையான இணையதளத்தை மறைக்கும் சுருக்க இணைப்பு." },
  lookalike: { en: "It uses a bank or company name, but it is not their real website.", hi: "इसमें बैंक या कंपनी का नाम है, पर यह उनकी असली वेबसाइट नहीं है।", ta: "வங்கி அல்லது நிறுவனத்தின் பெயர் உள்ளது, ஆனால் இது அவர்களின் உண்மையான இணையதளம் அல்ல." },
  tld: { en: "The website ending is often used by scammers.", hi: "ऐसी वेबसाइट का अंत अक्सर धोखेबाज़ इस्तेमाल करते हैं।", ta: "இந்த இணையதள முடிவை மோசடிக்காரர்கள் அடிக்கடி பயன்படுத்துவார்கள்." },
  ip: { en: "It is a number address, not a proper website name.", hi: "यह वेबसाइट का नाम नहीं, सिर्फ़ नंबर वाला पता है।", ta: "இது இணையதளப் பெயர் அல்ல, எண் முகவரி மட்டுமே." },
  punycode: { en: "It uses hidden look-alike letters.", hi: "इसमें मिलते-जुलते छिपे अक्षर हैं।", ta: "இதில் ஒத்த தோற்றமுடைய மறைந்த எழுத்துகள் உள்ளன." },
  http: { en: "It is not a secure (https) link.", hi: "यह सुरक्षित (https) लिंक नहीं है।", ta: "இது பாதுகாப்பான (https) இணைப்பு அல்ல." },
  messy: { en: "The name has many dashes or numbers, like fake sites.", hi: "नाम में बहुत सारे डैश या नंबर हैं, नकली साइट जैसे।", ta: "பெயரில் பல கோடுகள் அல்லது எண்கள் உள்ளன, போலி தளம் போல." },
  official: { en: "This is a known official website.", hi: "यह जानी-मानी आधिकारिक वेबसाइट है।", ta: "இது அறியப்பட்ட அதிகாரப்பூர்வ இணையதளம்." },
  unknown: { en: "I don't know this website. Don't enter any details on it.", hi: "यह वेबसाइट मुझे पता नहीं। इस पर कोई जानकारी न डालें।", ta: "இந்த இணையதளம் எனக்குத் தெரியாது. இதில் எந்த விவரமும் உள்ளிடாதீர்கள்." },
};

const URL_FIND = /\b((?:https?:\/\/|www\.)[^\s<>"'()]+|(?:[a-z0-9-]+\.)+(?:com|in|net|org|xyz|top|info|live|link|click|online|site|shop|co|io|me|cc|tk|ml|ga|cf|gq|buzz|icu|vip|app|ly|gl|at|gd|sbi|bank|work|support|loan|win|rest|cfd|sbs|quest|lol|monster)(?:\/[^\s<>"'()]*)?)/gi;

export function extractLinks(text: string): string[] {
  const found = text.match(URL_FIND) ?? [];
  return [...new Set(found.map((u) => u.replace(/[.,!?;:]+$/, "")))].slice(0, 5);
}

function isOfficial(host: string) {
  if (host.endsWith(".gov.in") || host.endsWith(".nic.in")) return true;
  return OFFICIAL.some((d) => host === d || host.endsWith("." + d));
}

export function checkLink(raw: string, lang: Lang): LinkReport {
  const withScheme = /^https?:\/\//i.test(raw) ? raw : "http://" + raw;
  let host = "";
  try {
    host = new URL(withScheme).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    host = raw.toLowerCase();
  }
  const ids: string[] = [];
  let score = 0;
  if (isOfficial(host)) {
    return { url: raw, host, risk: "low", reasons: [REASONS.official[lang]] };
  }
  if (SHORTENERS.includes(host)) { ids.push("shortener"); score += 2; }
  const plain = host.replace(/[^a-z]/g, "");
  if (BRANDS.some((b) => plain.includes(b))) { ids.push("lookalike"); score += 3; }
  const tld = host.split(".").pop() ?? "";
  if (RISKY_TLDS.includes(tld)) { ids.push("tld"); score += 2; }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) { ids.push("ip"); score += 3; }
  if (host.includes("xn--")) { ids.push("punycode"); score += 3; }
  if (/^http:\/\//i.test(raw)) { ids.push("http"); score += 1; }
  if ((host.match(/-/g) ?? []).length >= 2 || /\d{3,}/.test(host)) { ids.push("messy"); score += 1; }
  if (!ids.length) ids.push("unknown");
  const risk: LinkRisk = score >= 3 ? "high" : score >= 1 ? "medium" : "medium";
  return { url: raw, host, risk, reasons: ids.map((id) => REASONS[id][lang]) };
}

export function checkLinks(text: string, lang: Lang): LinkReport[] {
  return extractLinks(text).map((u) => checkLink(u, lang));
}
