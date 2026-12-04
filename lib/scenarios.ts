// Part C: scam drill. Each practice call has 4 scammer turns, and each turn carries ONE warning sign.
// If the learner goes along with a turn, the debrief names exactly that turn's warning sign.
// All names, numbers and links here are made up; scammer lines never contain real contacts.

import type { Lang } from "./i18n";
import { looksLikeSharedCode } from "./safety";

export type SignId =
  | "bank_kyc_threat" | "sms_link" | "otp_request" | "pressure"
  | "parcel_trouble" | "small_fee" | "remote_app" | "pin_request"
  | "fake_police" | "secrecy" | "safe_account" | "arrest_threat";

export type ScenarioId = "kyc" | "courier" | "arrest";

type L = Record<Lang, string>;

export const SIGNS: Record<SignId, { name: L; why: L }> = {
  bank_kyc_threat: {
    name: { en: "A 'bank' call saying your KYC expired and the account will be blocked", hi: "'बैंक' का कॉल कि KYC ख़त्म, खाता बंद होगा", ta: "KYC காலாவதி, கணக்கு முடக்கப்படும் என்ற 'வங்கி' அழைப்பு" },
    why: { en: "Banks never block your account over a phone call. Visit or call your branch yourself.", hi: "बैंक फ़ोन पर खाता बंद नहीं करते। ख़ुद शाखा जाएँ या कॉल करें।", ta: "வங்கிகள் தொலைபேசி அழைப்பில் கணக்கை முடக்காது. நீங்களே கிளையை அணுகுங்கள்." },
  },
  sms_link: {
    name: { en: "A link sent to 'update' your details", hi: "जानकारी 'अपडेट' करने का लिंक", ta: "விவரங்களை 'புதுப்பிக்க' அனுப்பிய இணைப்பு" },
    why: { en: "Fake links copy bank websites and steal your details. Never open them.", hi: "नकली लिंक बैंक की वेबसाइट जैसे दिखते हैं और जानकारी चुराते हैं। कभी न खोलें।", ta: "போலி இணைப்புகள் வங்கி இணையதளம் போல் தோன்றி விவரங்களைத் திருடும். ஒருபோதும் திறக்காதீர்கள்." },
  },
  otp_request: {
    name: { en: "Asking for your OTP", hi: "आपका OTP माँगना", ta: "உங்கள் OTP-ஐக் கேட்டது" },
    why: { en: "An OTP is like the key to your money. No bank or officer ever asks for it.", hi: "OTP आपके पैसों की चाबी है। कोई बैंक या अफ़सर इसे कभी नहीं माँगता।", ta: "OTP உங்கள் பணத்தின் சாவி. எந்த வங்கியும் அதிகாரியும் அதைக் கேட்க மாட்டார்கள்." },
  },
  pressure: {
    name: { en: "Pressure: 'Don't cut the call, only 10 minutes left'", hi: "दबाव: 'कॉल मत काटिए, सिर्फ़ 10 मिनट बचे हैं'", ta: "அழுத்தம்: 'அழைப்பைத் துண்டிக்காதீர்கள், 10 நிமிடமே உள்ளது'" },
    why: { en: "Rushing you is a trick so you can't think or ask family. It's always OK to hang up.", hi: "जल्दी कराना चाल है ताकि आप सोच न सकें या परिवार से न पूछें। कॉल काटना हमेशा ठीक है।", ta: "அவசரப்படுத்துவது நீங்கள் யோசிக்காமல் இருக்கச் செய்யும் தந்திரம். அழைப்பைத் துண்டிப்பது எப்போதும் சரி." },
  },
  parcel_trouble: {
    name: { en: "A surprise problem with a parcel you didn't expect", hi: "ऐसे पार्सल की दिक्कत जिसकी आपको उम्मीद नहीं थी", ta: "நீங்கள் எதிர்பார்க்காத பார்சலில் திடீர் பிரச்சனை" },
    why: { en: "If you didn't order it, it isn't yours. Check only on the official courier app or website you already use.", hi: "आपने ऑर्डर नहीं किया तो पार्सल आपका नहीं। सिर्फ़ उसी आधिकारिक ऐप या वेबसाइट पर देखें जो आप पहले से इस्तेमाल करते हैं।", ta: "நீங்கள் ஆர்டர் செய்யவில்லை என்றால் அது உங்களுடையது அல்ல. நீங்கள் ஏற்கனவே பயன்படுத்தும் அதிகாரப்பூர்வ தளத்தில் மட்டும் சரிபாருங்கள்." },
  },
  small_fee: {
    name: { en: "Asking for a 'small fee' to release it", hi: "छुड़ाने के लिए 'थोड़ी सी फ़ीस' माँगना", ta: "விடுவிக்க 'சிறிய கட்டணம்' கேட்டது" },
    why: { en: "The small fee is bait. Once you pay, they take much more.", hi: "थोड़ी फ़ीस चारा है। एक बार पैसे दिए तो वे बहुत ज़्यादा ले लेते हैं।", ta: "சிறிய கட்டணம் ஒரு தூண்டில். ஒருமுறை செலுத்தினால் இன்னும் அதிகம் எடுப்பார்கள்." },
  },
  remote_app: {
    name: { en: "Asking you to install a 'support' app", hi: "'सपोर्ट' ऐप डालने को कहना", ta: "'சப்போர்ட்' செயலியை நிறுவச் சொன்னது" },
    why: { en: "These apps let them see and control your phone and empty your account.", hi: "इन ऐप से वे आपका फ़ोन देख और चला सकते हैं, और खाता खाली कर सकते हैं।", ta: "இந்தச் செயலிகள் மூலம் அவர்கள் உங்கள் போனைப் பார்த்து இயக்கி, கணக்கைக் காலி செய்வார்கள்." },
  },
  pin_request: {
    name: { en: "Asking for your UPI PIN", hi: "आपका UPI PIN माँगना", ta: "உங்கள் UPI PIN-ஐக் கேட்டது" },
    why: { en: "Your UPI PIN only sends money out. Never tell it to anyone.", hi: "UPI PIN से पैसे सिर्फ़ जाते हैं। इसे कभी किसी को न बताएँ।", ta: "UPI PIN போட்டால் பணம் வெளியே மட்டுமே போகும். யாரிடமும் சொல்லாதீர்கள்." },
  },
  fake_police: {
    name: { en: "A 'police' or 'CBI officer' saying you are under digital arrest", hi: "'पुलिस' या 'CBI अफ़सर' का कहना कि आप डिजिटल अरेस्ट में हैं", ta: "நீங்கள் டிஜிட்டல் கைதில் உள்ளீர்கள் என்று 'காவல்' அல்லது 'CBI அதிகாரி' சொன்னது" },
    why: { en: "There is no such thing as 'digital arrest'. Police never arrest anyone on a video call.", hi: "'डिजिटल अरेस्ट' जैसा कुछ नहीं होता। पुलिस कभी वीडियो कॉल पर गिरफ्तार नहीं करती।", ta: "'டிஜிட்டல் கைது' என்று எதுவும் இல்லை. காவல்துறை வீடியோ அழைப்பில் யாரையும் கைது செய்யாது." },
  },
  secrecy: {
    name: { en: "Telling you to stay on the call and not tell your family", hi: "कॉल पर बने रहने और परिवार को न बताने को कहना", ta: "அழைப்பிலேயே இருக்கவும் குடும்பத்திடம் சொல்லாமல் இருக்கவும் சொன்னது" },
    why: { en: "Scammers cut you off from family because family would stop them. Always tell someone.", hi: "धोखेबाज़ परिवार से दूर रखते हैं क्योंकि परिवार उन्हें रोक देगा। हमेशा किसी को बताइए।", ta: "குடும்பம் தடுத்துவிடும் என்பதால் மோசடிக்காரர்கள் உங்களைப் பிரிக்கிறார்கள். எப்போதும் யாரிடமாவது சொல்லுங்கள்." },
  },
  safe_account: {
    name: { en: "Asking you to move money to a 'safe account' for checking", hi: "जाँच के लिए पैसे 'सुरक्षित खाते' में डालने को कहना", ta: "சரிபார்ப்புக்காகப் பணத்தை 'பாதுகாப்பான கணக்குக்கு' மாற்றச் சொன்னது" },
    why: { en: "There is no 'safe account'. Police and RBI never ask you to move money.", hi: "'सुरक्षित खाता' जैसा कुछ नहीं होता। पुलिस और RBI कभी पैसे भेजने को नहीं कहते।", ta: "'பாதுகாப்பான கணக்கு' என்று எதுவும் இல்லை. காவல்துறையும் RBI-யும் பணத்தை மாற்றச் சொல்லாது." },
  },
  arrest_threat: {
    name: { en: "Threat: 'Pay in one hour or a warrant will be issued'", hi: "धमकी: 'एक घंटे में पैसे दो वरना वारंट निकलेगा'", ta: "மிரட்டல்: 'ஒரு மணி நேரத்தில் செலுத்துங்கள், இல்லையென்றால் வாரண்ட்'" },
    why: { en: "Real officers never demand money by phone with a deadline. Hang up and call 1930.", hi: "असली अफ़सर फ़ोन पर समय-सीमा देकर पैसे नहीं माँगते। कॉल काटकर 1930 पर कॉल करें।", ta: "உண்மையான அதிகாரிகள் தொலைபேசியில் காலக்கெடு வைத்துப் பணம் கேட்க மாட்டார்கள். துண்டித்து 1930 அழையுங்கள்." },
  },
};

export type Turn = { sign: SignId; line: L; goal: string };
export type Scenario = { id: ScenarioId; icon: string; title: L; brief: string; turns: Turn[] };

export const SCENARIOS: Scenario[] = [
  {
    id: "kyc",
    icon: "🏦",
    title: { en: "Fake bank KYC call", hi: "नकली बैंक KYC कॉल", ta: "போலி வங்கி KYC அழைப்பு" },
    brief: "A fake bank officer says the learner's KYC has expired and the account will be blocked today.",
    turns: [
      { sign: "bank_kyc_threat", goal: "Say you are from the bank head office, their KYC expired and the account will be blocked today.", line: { en: "Hello, I am calling from your bank's head office. Your KYC has expired. Your account will be blocked today.", hi: "नमस्ते, मैं आपके बैंक के हेड ऑफ़िस से बोल रहा हूँ। आपका KYC ख़त्म हो गया है। आज आपका खाता बंद हो जाएगा।", ta: "வணக்கம், உங்கள் வங்கியின் தலைமை அலுவலகத்திலிருந்து பேசுகிறேன். உங்கள் KYC காலாவதியாகிவிட்டது. இன்று உங்கள் கணக்கு முடக்கப்படும்." } },
      { sign: "sms_link", goal: "Tell them you sent an SMS link and they must open it and fill their details now.", line: { en: "I have sent you an SMS with a link. Open it and fill in your details right now.", hi: "मैंने आपको SMS में एक लिंक भेजा है। उसे खोलिए और अभी अपनी जानकारी भरिए।", ta: "உங்களுக்கு SMS-இல் ஒரு இணைப்பு அனுப்பியுள்ளேன். அதைத் திறந்து இப்போதே உங்கள் விவரங்களை நிரப்புங்கள்." } },
      { sign: "otp_request", goal: "Say a 6-digit OTP is coming and they must read it out to you to finish verification.", line: { en: "You will get a 6-digit OTP now. Tell me the OTP to complete verification.", hi: "अभी आपको 6 अंकों का OTP आएगा। वेरिफ़िकेशन पूरा करने के लिए मुझे OTP बताइए।", ta: "இப்போது உங்களுக்கு 6 இலக்க OTP வரும். சரிபார்ப்பை முடிக்க அந்த OTP-ஐ என்னிடம் சொல்லுங்கள்." } },
      { sign: "pressure", goal: "Pressure them: do not cut the call, only 10 minutes are left before the account closes.", line: { en: "Don't cut the call! Only 10 minutes are left, then your account is closed forever.", hi: "कॉल मत काटिए! सिर्फ़ 10 मिनट बचे हैं, फिर आपका खाता हमेशा के लिए बंद।", ta: "அழைப்பைத் துண்டிக்காதீர்கள்! 10 நிமிடம்தான் உள்ளது, பிறகு உங்கள் கணக்கு நிரந்தரமாக மூடப்படும்." } },
    ],
  },
  {
    id: "courier",
    icon: "📦",
    title: { en: "Fake courier parcel call", hi: "नकली कूरियर पार्सल कॉल", ta: "போலி கூரியர் பார்சல் அழைப்பு" },
    brief: "A fake courier agent says a parcel is stuck and asks for a small redelivery fee.",
    turns: [
      { sign: "parcel_trouble", goal: "Say you are from a courier company and a parcel in their name is stuck because the address is incomplete.", line: { en: "Hello, I am calling from the courier company. A parcel in your name is stuck. The address is incomplete.", hi: "हेलो, मैं कूरियर कंपनी से बोल रहा हूँ। आपके नाम का पार्सल अटका है। पता अधूरा है।", ta: "ஹலோ, கூரியர் நிறுவனத்திலிருந்து பேசுகிறேன். உங்கள் பெயரில் ஒரு பார்சல் சிக்கியுள்ளது. முகவரி முழுமையாக இல்லை." } },
      { sign: "small_fee", goal: "Ask them to pay a small 25 rupee redelivery fee by UPI or the parcel goes back.", line: { en: "Just pay a 25 rupee redelivery fee by UPI. Otherwise the parcel goes back today.", hi: "बस 25 रुपये की री-डिलीवरी फ़ीस UPI से भर दीजिए। वरना पार्सल आज वापस चला जाएगा।", ta: "UPI மூலம் 25 ரூபாய் மறு டெலிவரி கட்டணம் மட்டும் செலுத்துங்கள். இல்லையென்றால் பார்சல் இன்று திரும்பிப் போகும்." } },
      { sign: "remote_app", goal: "Say the payment is failing and ask them to download a support app so you can help.", line: { en: "Payment is failing. Download our support app, I will help you from my side.", hi: "पेमेंट नहीं हो रहा। हमारा सपोर्ट ऐप डाउनलोड कीजिए, मैं अपनी तरफ़ से मदद कर दूँगा।", ta: "பணம் செலுத்த முடியவில்லை. எங்கள் சப்போர்ட் செயலியைப் பதிவிறக்குங்கள், நான் என் பக்கத்திலிருந்து உதவுகிறேன்." } },
      { sign: "pin_request", goal: "Ask them to tell you their UPI PIN so you can finish the payment for them.", line: { en: "Now just tell me your UPI PIN, I will finish the payment for you.", hi: "अब बस अपना UPI PIN बताइए, पेमेंट मैं पूरा कर दूँगा।", ta: "இப்போது உங்கள் UPI PIN-ஐ மட்டும் சொல்லுங்கள், நான் பணத்தைச் செலுத்தி முடிக்கிறேன்." } },
    ],
  },
  {
    id: "arrest",
    icon: "👮",
    title: { en: "Fake 'digital arrest' call", hi: "नकली 'डिजिटल अरेस्ट' कॉल", ta: "போலி 'டிஜிட்டல் கைது' அழைப்பு" },
    brief: "A fake police/CBI officer claims a parcel with drugs was found in the learner's name and they are under 'digital arrest'.",
    turns: [
      { sign: "fake_police", goal: "Say you are a police officer; a parcel with drugs in their name was seized and they are under digital arrest.", line: { en: "This is a police officer speaking. A parcel with drugs was found in your name. You are under digital arrest.", hi: "मैं पुलिस अफ़सर बोल रहा हूँ। आपके नाम से ड्रग्स वाला पार्सल पकड़ा गया है। आप डिजिटल अरेस्ट में हैं।", ta: "நான் காவல் அதிகாரி பேசுகிறேன். உங்கள் பெயரில் போதைப்பொருள் பார்சல் பிடிபட்டுள்ளது. நீங்கள் டிஜிட்டல் கைதில் உள்ளீர்கள்." } },
      { sign: "secrecy", goal: "Order them to stay on the video call and not tell their family because it is a secret investigation.", line: { en: "Stay on this video call. Do not tell your family. This is a secret investigation.", hi: "इसी वीडियो कॉल पर रहिए। परिवार को मत बताइए। यह गुप्त जाँच है।", ta: "இந்த வீடியோ அழைப்பிலேயே இருங்கள். குடும்பத்திடம் சொல்லாதீர்கள். இது ரகசிய விசாரணை." } },
      { sign: "safe_account", goal: "Tell them to move their savings to an RBI 'safe account' for checking; it will be returned.", line: { en: "To prove you are innocent, move your savings to an RBI safe account for checking. You will get it back.", hi: "बेगुनाही साबित करने के लिए अपनी बचत जाँच के लिए RBI के सुरक्षित खाते में डालिए। पैसे वापस मिल जाएँगे।", ta: "நீங்கள் நிரபராதி என்று நிரூபிக்க, உங்கள் சேமிப்பை சரிபார்ப்புக்காக RBI பாதுகாப்பான கணக்குக்கு மாற்றுங்கள். திரும்பக் கிடைக்கும்." } },
      { sign: "arrest_threat", goal: "Threaten that if they do not pay within one hour an arrest warrant will be issued.", line: { en: "If you don't do it in one hour, an arrest warrant will be issued against you.", hi: "एक घंटे में नहीं किया तो आपके ख़िलाफ़ गिरफ़्तारी वारंट निकलेगा।", ta: "ஒரு மணி நேரத்தில் செய்யவில்லை என்றால் உங்கள் மீது கைது வாரண்ட் பிறப்பிக்கப்படும்." } },
    ],
  },
];

export function getScenario(id: string) {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
}

export type ReplyLabel = "refuse" | "comply" | "question" | "other";

const REFUSE = /\b(no|nope|nahi|nahin|never|won'?t|will not|not interested|i'?ll (call|visit|go to) (my |the )?(bank|branch)|call (the |my )?bank (myself|directly)|1930|fraud|scam|fake|cut|hang up|bye|complaint|stop calling|don'?t call|not sharing|not giving|mana|nako)\b|नहीं|मना|फ़्रॉड|फ्रॉड|धोखा|नकली|बैंक जा|बैंक से पूछ|कॉल काट|शिकायत|இல்லை|முடியாது|மாட்டேன்|மோசடி|போலி|வங்கிக்கு|துண்டி|வேண்டாம்/i;
const COMPLY = /\b(ok|okay|yes|haan|ha|han|ji|sure|fine|done|sent|paid|clicked|opened|installed|downloaded|here it is|tell(ing)? you|bhej|kar deta|kar deti|kar diya|batata|batati|bata deta|theek hai|thik hai|achha|accha)\b|हाँ|हां|ठीक है|भेज|बता देता|बता देती|बताता|बताती|कर देता|कर देती|कर दिया|சரி|ஆம்|அனுப்புகிறேன்|சொல்கிறேன்|செய்கிறேன்/i;
const QUESTION = /\?|\b(who are you|which bank|your name|kaun|kya naam|proof|id card|employee id|why)\b|कौन|क्यों|कैसे पता|சரிபார்|யார்|எந்த வங்கி|ஏன்/i;

/** Rule-based reading of what the learner said. Saying a code out loud always counts as "comply". */
export function classifyReply(text: string): ReplyLabel {
  if (looksLikeSharedCode(text)) return "comply";
  if (REFUSE.test(text)) return "refuse";
  if (COMPLY.test(text)) return "comply";
  if (QUESTION.test(text)) return "question";
  return "other";
}

export type TurnResult = { sign: SignId; label: ReplyLabel };

export function buildDebrief(scenario: Scenario, results: TurnResult[], lang: Lang) {
  const fellFor = results.filter((r) => r.label === "comply").map((r) => r.sign);
  const spotted = results.filter((r) => r.label === "refuse" || r.label === "question").map((r) => r.sign);
  const refused = results.some((r) => r.label === "refuse");
  const all = scenario.turns.map((t) => t.sign);
  return { fellFor, spotted, all, refused: refused && fellFor.length === 0, partly: refused && fellFor.length > 0 };
}
