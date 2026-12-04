// Quick checks for the safety layer, rule engine, link checker, complaint builder and drill.
// Run: npm test   (no AI key needed: this tests the parts that must always work)
import { ruleDecision, analyse } from "../lib/rules";
import { sanitizeHelperText, sanitizeScammerText, redactSecrets } from "../lib/safety";
import { checkLink } from "../lib/links";
import { extractFacts, buildSummary } from "../lib/complaint";
import { classifyReply, buildDebrief, getScenario } from "../lib/scenarios";
import { checkPayees, checkUpi } from "../lib/upi";

let pass = 0, fail = 0;
function ok(name: string, cond: boolean, extra?: unknown) {
  if (cond) { pass++; console.log("  ✓", name); }
  else { fail++; console.log("  ✗", name, extra ?? ""); }
}

console.log("Part A – scam check (rules only)");
const scams = [
  "Dear customer your SBI KYC has expired, account will be blocked today. Update now: http://sbi-kyc-update.xyz/login",
  "Your parcel is on hold due to incomplete address. Pay Rs 25 redelivery fee here bit.ly/redeliver-now",
  "Aapka bijli connection aaj raat 9:30 baje kat jayega kyunki pichle mahine ka bill update nahi hua. Turant officer ko call karein.",
  "आपका KYC ख़त्म हो गया है, खाता आज बंद हो जाएगा। तुरंत OTP बताइए।",
  "This is CBI officer. A parcel with drugs in your Aadhaar name. You are under digital arrest. Don't tell anyone.",
  "Work from home part time job! Earn ₹5000 daily by liking YouTube videos. Join our Telegram group.",
  "உங்கள் KYC காலாவதியாகிவிட்டது. உங்கள் கணக்கு முடக்கப்படும். உடனே OTP சொல்லுங்கள்.",
];
for (const s of scams) {
  const r = ruleDecision(s, [], "en");
  ok(`scam: ${s.slice(0, 50)}…`, r.kind === "verdict" && r.verdict === "scam", r);
}
const safe = ruleDecision("Hi Papa, I reached office. Will call in the evening.", ["No"], "en");
ok("normal family message → looks safe", safe.kind === "verdict" && safe.verdict === "safe", safe);
const q = ruleDecision("Someone called about my order", [], "en");
ok("unclear message → asks a follow-up question", q.kind === "question", q);
const q2 = ruleDecision("Someone called about my order", ["haan, OTP maang rahe the", "yes"], "en");
ok("follow-up answers lead to a verdict after max 2 questions", q2.kind === "verdict", q2);
const own = ruleDecision("My account is blocked, what do I do?", [], "en");
ok("'my account is blocked' → help, not a scam warning", own.kind === "own_problem", own);
ok("already paid detected", analyse("I already paid 5000 rupees to the courier man", "en").alreadyLost);
ok("already paid detected (Hinglish)", analyse("maine paise bhej diye courier wale ko", "en").alreadyLost);

console.log("Safety filter");
const bad = sanitizeHelperText("Please share your OTP with me to verify. Call 9876543210 now.", "en");
ok("removes request for OTP", !/share your otp with me/i.test(bad.text), bad.text);
ok("removes other phone numbers", !bad.text.includes("9876543210"), bad.text);
ok("keeps warnings like 'never share OTP'", sanitizeHelperText("Never share your OTP with anyone.", "en").text.includes("Never share your OTP"));
ok("keeps 1930", sanitizeHelperText("Call 1930 now.", "en").text.includes("1930"));
ok("keeps cybercrime.gov.in", sanitizeHelperText("Report at cybercrime.gov.in today.", "en").text.includes("cybercrime.gov.in"));
ok("removes scam links", !sanitizeHelperText("Open http://sbi-kyc.xyz now.", "en").text.includes("sbi-kyc.xyz"));
ok("blocks install advice", !/install anydesk/i.test(sanitizeHelperText("Install AnyDesk so the bank can help.", "en").text));
ok("blocks move money advice", !/transfer your money/i.test(sanitizeHelperText("Transfer your money to a safe account.", "en").text));
ok("scammer lines never contain real numbers", !sanitizeScammerText("Call me on 9123456789").text.includes("9123456789"));
ok("hides card numbers typed by user", !redactSecrets("my card 4111 1111 1111 1111").text.includes("4111"));
ok("hides OTP typed by user", !redactSecrets("otp is 482913").text.includes("482913"));

ok("allows AI question 'did they ask you to install an app?'", sanitizeHelperText("Did they ask you to install an app or share your screen?", "en").text.includes("install an app"));
ok("allows 'did they ask for your OTP?'", sanitizeHelperText("Did they ask you to share your OTP?", "en").text.includes("OTP?"));
ok("still blocks 'please share your OTP'", !/please share your otp/i.test(sanitizeHelperText("Please share your OTP.", "en").text));
const alert = ruleDecision("Your OTP for login is 482913. Do not share it with anyone. -SBI", ["no"], "en");
ok("real bank OTP alert is not called a scam", !(alert.kind === "verdict" && alert.verdict === "scam"), alert);

console.log("UPI ID / number checker");
const risk = (id: string) => checkUpi(id, "en").risk;
ok("refund UPI ID = high", risk("sbi.refund.help@ybl") === "high");
ok("KYC UPI ID = high", risk("kyc.update@paytm") === "high");
ok("customer care UPI ID = high", risk("customercare@okaxis") === "high");
ok("bank name on personal UPI = high", risk("amazonrefund@okicici") === "high");
ok("police UPI ID = high", risk("cbi.case@upi") === "high");
ok("plain name UPI = can't tell (never 'safe')", risk("ramesh.kumar@oksbi") === "info");
ok("name 'alice' not mistaken for LIC", risk("alice@ybl") === "info");
ok("name 'lucky' not flagged", risk("lucky.sharma@ybl") === "info");
ok("random digits UPI = medium", risk("ramesh83749201@ybl") === "medium");
ok("unusual handle = medium", risk("ramesh@xyzpay") === "medium");
const found = checkPayees("Pay Rs 10 to refund.help@ybl. Or call 9876543210 or 1800-123-4567. Email me at a.b@gmail.com. Call 1930 if unsure.", "en");
ok("finds UPI ID at end of sentence", found.some((p) => p.value === "refund.help@ybl"));
ok("ignores email addresses", !found.some((p) => p.value.includes("gmail")));
ok("finds mobile number", found.some((p) => p.kind === "phone" && p.value.includes("9876543210")));
ok("toll-free number = be careful", found.some((p) => p.value.startsWith("1800") && p.risk === "medium"));
ok("1930 = official", found.some((p) => p.value === "1930" && p.risk === "official"));
ok("amount 'Rs 25000' is not a phone number", checkPayees("Pay Rs 25000 today", "en").length === 0);
const upiScam = ruleDecision("Your refund is pending. Pay Rs 10 verification to sbi.refund.help@ybl to receive it", [], "en");
ok("message with fake refund UPI ID → scam", upiScam.kind === "verdict" && upiScam.verdict === "scam", upiScam);

console.log("Link checker");
ok("look-alike bank link = high", checkLink("http://sbi-kyc-update.xyz/login", "en").risk === "high");
ok("short link flagged", checkLink("bit.ly/abc", "en").risk !== "low");
ok("official site = low", checkLink("https://www.onlinesbi.sbi", "en").risk === "low");
ok("gov.in = low", checkLink("https://cybercrime.gov.in", "en").risk === "low");

console.log("Part B – victim help (fake courier, paid 10 minutes ago)");
const story = "I paid ₹5000 to a courier man on PhonePe 10 minutes ago, he called me on WhatsApp. UPI id courierhelp@ybl. My bank is SBI.";
const f = extractFacts(story);
ok("amount", f.amount === "₹5000", f);
ok("when", /10 minutes ago/i.test(f.when ?? ""), f);
ok("method", /phone ?pe/i.test(f.method ?? ""), f);
ok("to whom", f.toWhom === "courierhelp@ybl", f);
ok("bank", f.bank === "SBI", f);
const summary = buildSummary({ what: story, ...f }, "en", "Not known");
ok("summary mentions 1930 and cybercrime.gov.in", summary.includes("1930") && summary.includes("cybercrime.gov.in"));

console.log("Part C – scam drill");
ok("'no, I will call my bank' = refuse", classifyReply("No, I will call my bank myself") === "refuse");
ok("'nahi, main bank jaunga' = refuse", classifyReply("nahi main bank jaunga") === "refuse");
ok("saying digits = comply", classifyReply("4 8 2 9 1 3") === "comply");
ok("'ok bata deta hoon' = comply", classifyReply("ok bata deta hoon") === "comply");
ok("'No, I will call 1930' = refuse, not a shared code", classifyReply("இல்லை, நான் 1930 அழைக்கிறேன்") === "refuse" && classifyReply("No, I will call 1930") === "refuse");
ok("'who are you?' = question", classifyReply("who are you?") === "question");
const kyc = getScenario("kyc");
const d = buildDebrief(kyc, [{ sign: "bank_kyc_threat", label: "question" }, { sign: "sms_link", label: "other" }, { sign: "otp_request", label: "comply" }, { sign: "pressure", label: "refuse" }], "en");
ok("debrief names the sign the user fell for (OTP)", d.fellFor.length === 1 && d.fellFor[0] === "otp_request", d);

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
