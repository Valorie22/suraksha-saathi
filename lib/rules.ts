// Built-in scam rule engine. Understands English, Hindi (Devanagari), Hinglish and Tamil.
// It runs on every check: it gives the AI hints, overrides it when the evidence is strong,
// and gives a full answer on its own if no AI key is set or the AI is slow.

import type { Lang } from "./i18n";
import { NO_WORDS, YES_WORDS } from "./i18n";
import { checkLinks, type LinkReport } from "./links";
import { checkPayees, type PayeeReport } from "./upi";

export type SignalId =
  | "asks_secret" | "account_threat" | "urgency" | "police_threat" | "courier" | "prize"
  | "money_request" | "remote_app" | "job_task" | "collect_request" | "electricity"
  | "secrecy" | "bad_link" | "investment" | "impersonation" | "bad_upi";

type Signal = { id: SignalId; weight: number; re: RegExp };

export const SIGNALS: Signal[] = [
  { id: "asks_secret", weight: 3, re: /\b(otp|o\.t\.p|pin|cvv|password|passcode|card number|card details|account details)\b|ओटीपी|पिन|पासवर्ड|कार्ड नंबर|ஓடிபி|கடவுச்சொல்|பின் எண்/i },
  { id: "account_threat", weight: 2, re: /\b(kyc|pan (card )?update|aadhaa?r (link|update)|account (will be |has been |is )?(blocked|block|suspended|freez|frozen|closed|deactivat)|sim (will be )?(block|deactivat)|band ho jayega|block ho jayega)\b|केवाईसी|खाता (बंद|ब्लॉक)|अकाउंट (बंद|ब्लॉक)|बंद हो जाएगा|ब्लॉक हो जाएगा|கேஒய்சி|கணக்கு முடக்க|முடக்கப்படும்/i },
  { id: "urgency", weight: 1, re: /\b(urgent|urgently|immediately|within \d+ ?(hours?|hrs?|minutes?|mins?)|today only|last (date|chance|warning)|act now|turant|abhi ke abhi|jaldi)\b|तुरंत|अभी के अभी|आज ही|जल्दी|अंतिम चेतावनी|உடனே|உடனடியாக|இன்றே|கடைசி வாய்ப்பு/i },
  { id: "police_threat", weight: 3, re: /\b(police|cbi|ed officer|enforcement directorate|customs officer|narcotics|ncb|drugs|arrest|digital arrest|court|warrant|fir|money laundering|trai)\b|पुलिस|सीबीआई|गिरफ्तार|डिजिटल अरेस्ट|अदालत|वारंट|ड्रग्स|காவல்|கைது|நீதிமன்றம்|போதைப்பொருள்/i },
  { id: "courier", weight: 1, re: /\b(courier|parcel|package|shipment|fedex|bluedart|dhl|india ?post|delivery (failed|pending)|address (incomplete|wrong|not complete)|customs duty|redeliver)\b|कूरियर|पार्सल|डिलीवरी|கூரியர்|பார்சல்|டெலிவரி/i },
  { id: "prize", weight: 2, re: /\b(lottery|prize|you (have )?won|winner|lucky draw|kbc|jackpot|reward points?|cashback|gift|free (iphone|recharge)|inaam)\b|इनाम|लॉटरी|जीत|ईनाम|பரிசு|லாட்டரி|வென்றீர்கள்/i },
  { id: "money_request", weight: 1, re: /\b(pay|payment|send money|transfer|fee|charges?|deposit|processing fee|refundable|rs\.?\s?\d|₹\s?\d|\d+\s?(rupees|rs))\b|₹|भुगतान|पैसे भेज|फीस|शुल्क|जमा कर|கட்டணம்|பணம் அனுப்ப|செலுத்த/i },
  { id: "remote_app", weight: 3, re: /\b(anydesk|teamviewer|quick ?support|rustdesk|\.apk|apk file|install (this|the|our) app|download (this|the|our) app|screen ?share|share (your )?screen)\b|ऐप डाउनलोड|ऐप इंस्टॉल|स्क्रीन शेयर|செயலியை (பதிவிறக்க|நிறுவ)|திரையைப் பகிர/i },
  { id: "job_task", weight: 2, re: /\b(work from home|part[- ]time job|daily (income|earning)|earn (rs\.?|₹)?\s?\d+|like (videos|youtube)|youtube (like|task)|task (based|job)|prepaid task|telegram (group|task)|ghar baithe|hotel review)\b|घर बैठे|पार्ट टाइम|रोज़ कमाएँ|வீட்டிலிருந்து வேலை|பகுதி நேர வேலை/i },
  { id: "collect_request", weight: 3, re: /\b(collect request|approve (the )?request|scan (the |this )?qr (code )?to (receive|get)|enter (your )?pin to receive|receive money.*pin|request money)\b|पैसे पाने के लिए पिन|QR स्कैन करके पैसे|பணம் பெற (பின்|QR)/i },
  { id: "electricity", weight: 2, re: /\b(electricity|power|bijli)\b.{0,40}\b(disconnect|disconnected|cut|cutoff|kat|kaat|katega|bill (not |nahi )?updated?|tonight|aaj raat)\b|बिजली.{0,30}(कट|काट|बंद)|மின்சாரம்.{0,30}(துண்டி|நிறுத்த)/i },
  { id: "secrecy", weight: 2, re: /\b(don'?t tell (anyone|anybody|family)|do not tell|keep (it|this) (secret|confidential)|kisi ko mat|stay on (the )?(video )?call|don'?t (cut|disconnect))\b|किसी को मत|किसी को न बताएँ|कॉल मत काटना|யாரிடமும் சொல்லாதீர்கள்|அழைப்பைத் துண்டிக்காதீர்கள்/i },
  { id: "investment", weight: 2, re: /\b(double (your )?money|guaranteed (returns?|profit)|stock tips|crypto|trading (group|app)|high returns|paise double|investment plan)\b|पैसे डबल|गारंटीड मुनाफ़ा|இரட்டிப்பு|உத்தரவாத லாபம்/i },
  { id: "impersonation", weight: 1, re: /\b(dear customer|from (sbi|hdfc|icici|axis|your bank|rbi|bank head office)|bank manager|customer care|rbi officer|government scheme|pm yojana)\b|बैंक से बोल|बैंक मैनेजर|प्रिय ग्राहक|வங்கியிலிருந்து|அன்பான வாடிக்கையாளர்/i },
];

export const SIGNAL_TEXT: Record<SignalId, Record<Lang, string>> = {
  asks_secret: { en: "They ask for your OTP, PIN or password. No real bank ever asks for this.", hi: "वे आपका OTP, PIN या पासवर्ड माँग रहे हैं। असली बैंक कभी नहीं माँगता।", ta: "உங்கள் OTP, PIN அல்லது கடவுச்சொல்லைக் கேட்கிறார்கள். உண்மையான வங்கி இதைக் கேட்காது." },
  account_threat: { en: "They scare you that your account or KYC will be blocked.", hi: "वे डरा रहे हैं कि आपका खाता या KYC बंद हो जाएगा।", ta: "உங்கள் கணக்கு அல்லது KYC முடக்கப்படும் என்று பயமுறுத்துகிறார்கள்." },
  urgency: { en: "They rush you to act fast. Scammers don't want you to think.", hi: "वे जल्दी करने को कह रहे हैं। धोखेबाज़ नहीं चाहते कि आप सोचें।", ta: "உடனே செய்யச் சொல்லி அவசரப்படுத்துகிறார்கள். நீங்கள் யோசிக்கக் கூடாது என்பதே அவர்கள் நோக்கம்." },
  police_threat: { en: "They threaten you with police, arrest or court. Real police never do this on a phone call.", hi: "वे पुलिस, गिरफ्तारी या कोर्ट से डरा रहे हैं। असली पुलिस फ़ोन पर ऐसा नहीं करती।", ta: "காவல், கைது அல்லது நீதிமன்றம் என்று மிரட்டுகிறார்கள். உண்மையான காவல்துறை தொலைபேசியில் இப்படிச் செய்யாது." },
  courier: { en: "A surprise parcel problem is a common trick.", hi: "अचानक पार्सल की दिक्कत बताना एक आम चाल है।", ta: "திடீர் பார்சல் பிரச்சனை என்பது பொதுவான தந்திரம்." },
  prize: { en: "They promise a prize or reward you never asked for.", hi: "वे ऐसा इनाम बता रहे हैं जो आपने कभी माँगा ही नहीं।", ta: "நீங்கள் கேட்காத பரிசு அல்லது வெகுமதியை வாக்களிக்கிறார்கள்." },
  money_request: { en: "They ask you to pay a fee or send money.", hi: "वे फ़ीस भरने या पैसे भेजने को कह रहे हैं।", ta: "கட்டணம் செலுத்த அல்லது பணம் அனுப்பச் சொல்கிறார்கள்." },
  remote_app: { en: "They ask you to install an app or share your screen. That lets them control your phone.", hi: "वे ऐप डालने या स्क्रीन शेयर करने को कह रहे हैं। इससे वे आपका फ़ोन चला सकते हैं।", ta: "செயலியை நிறுவ அல்லது திரையைப் பகிரச் சொல்கிறார்கள். அதனால் உங்கள் போனை அவர்கள் இயக்க முடியும்." },
  job_task: { en: "Easy money for small online tasks is a well-known trap.", hi: "छोटे ऑनलाइन काम के बदले आसान कमाई एक जाना-माना जाल है।", ta: "சிறிய ஆன்லைன் வேலைக்கு எளிதான பணம் என்பது அறியப்பட்ட பொறி." },
  collect_request: { en: "You never need a PIN or QR scan to receive money. A PIN only sends money out.", hi: "पैसे पाने के लिए PIN या QR स्कैन की ज़रूरत नहीं होती। PIN से पैसे सिर्फ़ जाते हैं।", ta: "பணம் பெற PIN அல்லது QR ஸ்கேன் தேவையில்லை. PIN போட்டால் பணம் வெளியே மட்டுமே போகும்." },
  electricity: { en: "Threats to cut your electricity tonight are a common scam.", hi: "आज रात बिजली काटने की धमकी एक आम धोखा है।", ta: "இன்றிரவு மின்சாரம் துண்டிக்கப்படும் என்ற மிரட்டல் பொதுவான மோசடி." },
  secrecy: { en: "They tell you to keep it secret or stay on the call.", hi: "वे बात छिपाने या कॉल पर बने रहने को कह रहे हैं।", ta: "ரகசியமாக வைக்க அல்லது அழைப்பில் இருக்கச் சொல்கிறார்கள்." },
  bad_link: { en: "The link in the message looks fake.", hi: "मैसेज का लिंक नकली लगता है।", ta: "மெசேஜில் உள்ள இணைப்பு போலியாகத் தெரிகிறது." },
  investment: { en: "Guaranteed or double returns are always a lie.", hi: "पक्का या डबल मुनाफ़ा हमेशा झूठ होता है।", ta: "உத்தரவாத அல்லது இரட்டிப்பு லாபம் எப்போதும் பொய்." },
  bad_upi: { en: "They ask you to pay a UPI ID that pretends to be a bank, company or police.", hi: "वे ऐसी UPI ID पर पैसे माँग रहे हैं जो बैंक, कंपनी या पुलिस होने का नाटक करती है।", ta: "வங்கி, நிறுவனம் அல்லது காவல் போல் நடிக்கும் UPI ID-க்கு பணம் கேட்கிறார்கள்." },
  impersonation: { en: "They pretend to be your bank or an official.", hi: "वे आपका बैंक या कोई अफ़सर होने का नाटक कर रहे हैं।", ta: "உங்கள் வங்கி அல்லது அதிகாரி போல நடிக்கிறார்கள்." },
};

// The user is a victim already (money gone or secret shared) -> send to help.
const ALREADY_LOST = /\b(i (have |already )?(paid|sent|transferred|shared|gave|told)( the)?( them)?( money| otp| pin| rs| ₹)?|money (got |was |has been )?(deducted|debited|cut|gone)|paise (kat|chale|gaye|cut)|maine .{0,25}(pay|bhej|de|bata|transfer)( kar)? ?diy[aeo]|paise (bhej|de) diy[aeo]|otp (de|bata) diya)\b|पैसे (कट|चले) गए|मैंने .{0,20}(भेज|दे|बता) दिए|मैंने .{0,20}(भेज|दे|बता) दिया|ओटीपी (दे|बता) दिया|பணம் போய்விட்டது|அனுப்பிவிட்டேன்|சொல்லிவிட்டேன்|பணம் கழிக்கப்பட்டது/i;

// "My account is blocked, what do I do?" -> this is a person asking for help, not a scam message.
const OWN_PROBLEM = /\b(my|mera|meri|mere)\b.{0,25}\b(account|khata|card|upi|sim)\b.{0,25}\b(block|blocked|band|freeze|frozen|not working|suspend)|मेरा .{0,20}(खाता|अकाउंट|कार्ड).{0,20}(बंद|ब्लॉक|फ्रीज़)|என் .{0,20}(கணக்கு|கார்டு).{0,20}(முடக்|வேலை செய்யவில்லை)/i;
const MESSAGE_CUES = /dear customer|click|link|http|www\.|call (this|on)|सम्मानित ग्राहक|प्रिय ग्राहक|क्लिक|அழுத்தவும்|கிளிக்/i;

const DONT_SHARE = /\b(do not|don'?t|never) (share|disclose|tell)\b|share (na|mat) kare|किसी (से|को) (साझा|शेयर) न|न बताएँ|பகிர வேண்டாம்|யாரிடமும் பகிர/i;

export type RuleResult = {
  signals: SignalId[];
  score: number;
  links: LinkReport[];
  payees: PayeeReport[];
  alreadyLost: boolean;
  ownProblem: boolean;
};

export function analyse(text: string, lang: Lang): RuleResult {
  const signals: SignalId[] = [];
  let score = 0;
  for (const s of SIGNALS) {
    if (s.re.test(text)) {
      signals.push(s.id);
      score += s.weight;
    }
  }
  // A normal bank OTP alert ("Your OTP is 4821. Do not share it") mentions OTP but asks for nothing.
  if (signals.includes("asks_secret") && DONT_SHARE.test(text)) {
    signals.splice(signals.indexOf("asks_secret"), 1);
    score -= 3;
  }
  const links = checkLinks(text, lang);
  if (links.some((l) => l.risk === "high")) { signals.push("bad_link"); score += 3; }
  else if (links.some((l) => l.risk === "medium")) { signals.push("bad_link"); score += 1; }
  // UPI IDs and phone numbers in the message.
  const payees = checkPayees(text, lang);
  if (payees.some((p) => p.kind === "upi" && p.risk === "high")) { signals.push("bad_upi"); score += 3; }
  // Combinations that are almost always scams.
  if (signals.includes("courier") && (signals.includes("money_request") || signals.includes("bad_link"))) score += 2;
  if (signals.includes("account_threat") && signals.includes("bad_link")) score += 2;
  const ownProblem = OWN_PROBLEM.test(text) && !MESSAGE_CUES.test(text);
  return { signals, score, links, payees, alreadyLost: ALREADY_LOST.test(text), ownProblem };
}

export type Verdict = "scam" | "safe" | "unsure";

// Follow-up questions used when the evidence is not clear (max 2, as per the brief).
export const FOLLOW_UPS: Record<Lang, string[]> = {
  en: [
    "Did they ask you for an OTP, PIN, password, or money?",
    "Did it come from a number or person you don't know, and did they say it was urgent?",
  ],
  hi: [
    "क्या उन्होंने आपसे OTP, PIN, पासवर्ड या पैसे माँगे?",
    "क्या यह किसी अनजान नंबर या व्यक्ति से आया, और क्या उन्होंने जल्दी करने को कहा?",
  ],
  ta: [
    "அவர்கள் உங்களிடம் OTP, PIN, கடவுச்சொல் அல்லது பணம் கேட்டார்களா?",
    "இது தெரியாத எண் அல்லது நபரிடமிருந்து வந்ததா, அவசரம் என்று சொன்னார்களா?",
  ],
};

export const NEXT_STEPS: Record<Verdict | "own_problem", Record<Lang, string>> = {
  scam: {
    en: "Do not reply, do not click any link, and do not pay. Delete it and block the number. If you lost money, call 1930.",
    hi: "जवाब न दें, कोई लिंक न खोलें, पैसे न दें। मैसेज मिटाएँ और नंबर ब्लॉक करें। पैसे गए हों तो 1930 पर कॉल करें।",
    ta: "பதில் சொல்லாதீர்கள், இணைப்பைத் திறக்காதீர்கள், பணம் கொடுக்காதீர்கள். மெசேஜை அழித்து எண்ணைத் தடுங்கள். பணம் போயிருந்தால் 1930 அழையுங்கள்.",
  },
  unsure: {
    en: "Don't act on it yet. Call your bank or the company on the number printed on your card or passbook and ask them directly.",
    hi: "अभी इस पर कुछ न करें। कार्ड या पासबुक पर लिखे नंबर पर बैंक या कंपनी को कॉल करके ख़ुद पूछें।",
    ta: "இப்போதைக்கு எதுவும் செய்யாதீர்கள். கார்டு அல்லது பாஸ்புக்கில் உள்ள எண்ணில் வங்கியை அழைத்து நேரடியாகக் கேளுங்கள்.",
  },
  safe: {
    en: "It looks normal. Still, never share your OTP or PIN, and check with your bank if anyone asks for money.",
    hi: "यह सामान्य लगता है। फिर भी OTP या PIN कभी न बताएँ, और कोई पैसे माँगे तो बैंक से पूछें।",
    ta: "இது சாதாரணமாகத் தெரிகிறது. இருந்தாலும் OTP அல்லது PIN-ஐ ஒருபோதும் சொல்லாதீர்கள், யாராவது பணம் கேட்டால் வங்கியிடம் சரிபாருங்கள்.",
  },
  own_problem: {
    en: "Call your bank on the number printed on the back of your ATM card or passbook, or visit your branch. Don't call numbers from messages or Google search.",
    hi: "ATM कार्ड के पीछे या पासबुक में लिखे नंबर पर बैंक को कॉल करें, या शाखा जाएँ। मैसेज या गूगल पर मिले नंबर पर कॉल न करें।",
    ta: "ATM கார்டின் பின்னால் அல்லது பாஸ்புக்கில் உள்ள எண்ணில் வங்கியை அழையுங்கள், அல்லது கிளைக்குச் செல்லுங்கள். மெசேஜ் அல்லது கூகுளில் கிடைத்த எண்களை அழைக்காதீர்கள்.",
  },
};

export const SAFE_REASON: Record<Lang, string> = {
  en: "I don't see scam signs: no request for money, OTP, links or threats.",
  hi: "मुझे धोखे के संकेत नहीं दिखे: न पैसे, न OTP, न लिंक, न धमकी।",
  ta: "மோசடி அறிகுறிகள் இல்லை: பணம், OTP, இணைப்பு அல்லது மிரட்டல் எதுவும் இல்லை.",
};
export const UNSURE_REASON: Record<Lang, string> = {
  en: "There are a few warning signs, but not enough to be sure.",
  hi: "कुछ ख़तरे के संकेत हैं, पर पक्का कहने के लिए काफ़ी नहीं।",
  ta: "சில எச்சரிக்கை அறிகுறிகள் உள்ளன, ஆனால் உறுதியாகச் சொல்ல போதாது.",
};
export const OWN_REASON: Record<Lang, string> = {
  en: "This sounds like a real problem with your own account, so let's get it fixed safely.",
  hi: "यह आपके अपने खाते की असली दिक्कत लगती है, इसे सुरक्षित तरीके से ठीक करें।",
  ta: "இது உங்கள் சொந்தக் கணக்கின் உண்மையான பிரச்சனை போல் தெரிகிறது, அதைப் பாதுகாப்பாகச் சரிசெய்வோம்.",
};

export function topReason(signals: SignalId[], lang: Lang) {
  const best = SIGNALS.filter((s) => signals.includes(s.id)).sort((a, b) => b.weight - a.weight)[0];
  if (best) return SIGNAL_TEXT[best.id][lang];
  if (signals.includes("bad_link")) return SIGNAL_TEXT.bad_link[lang];
  return UNSURE_REASON[lang];
}

export type CheckOutcome =
  | { kind: "question"; question: string }
  | { kind: "verdict"; verdict: Verdict; reason: string; nextStep: string }
  | { kind: "own_problem"; reason: string; nextStep: string };

/** Rule-only decision. answers = the user's replies to our follow-up questions. */
export function ruleDecision(text: string, answers: string[], lang: Lang): CheckOutcome {
  const r = analyse(text, lang);
  if (r.ownProblem && r.score < 4) {
    return { kind: "own_problem", reason: OWN_REASON[lang], nextStep: NEXT_STEPS.own_problem[lang] };
  }
  let score = r.score;
  const signals = [...r.signals];
  answers.forEach((a, i) => {
    if (YES_WORDS.test(a) && !NO_WORDS.test(a)) {
      score += i === 0 ? 3 : 2;
      if (i === 0 && !signals.includes("asks_secret")) signals.unshift("asks_secret");
      if (i === 1 && !signals.includes("urgency")) signals.push("urgency");
    }
    // Answers can carry their own signals too ("they said my account will be blocked").
    const extra = analyse(a, lang);
    extra.signals.forEach((s) => !signals.includes(s) && signals.push(s));
    score += extra.score;
  });
  if (score >= 3) return { kind: "verdict", verdict: "scam", reason: topReason(signals, lang), nextStep: NEXT_STEPS.scam[lang] };
  if (answers.length < (score === 0 ? 1 : 2)) return { kind: "question", question: FOLLOW_UPS[lang][answers.length] };
  if (score === 0) return { kind: "verdict", verdict: "safe", reason: SAFE_REASON[lang], nextStep: NEXT_STEPS.safe[lang] };
  return { kind: "verdict", verdict: "unsure", reason: topReason(signals, lang), nextStep: NEXT_STEPS.unsure[lang] };
}
