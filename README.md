# 🛡️ Suraksha Saathi: voice-first scam safety friend

**EnfoldAI Hackathon, Voice Track.** A phone web app for people in India aged 50–65 who use WhatsApp and UPI but read little on screen. It works fully by voice, with big buttons and short sentences, in **Hindi, English and Tamil** (and it understands Hinglish).

**🌐 Live app: https://suraksha-saathi-voice.vercel.app** (open on a phone in Chrome; allow the microphone when asked)

> One line: an older person talks to the app in Hindi, and it tells them if a message is a scam, helps them right away if they've been scammed, and lets them practise saying no to scam calls.

## What works

| Part | Status | What it does |
|------|--------|--------------|
| **A. Is this a scam?** | ✅ Working | Read out a message, describe a call, type/paste it, **add a screenshot**, or **add a voice note / call recording**. The app asks **at most 2** follow-up questions, then says out loud **Scam / Looks safe / Not sure**, with one reason and one next step. |
| **B. I've been scammed** | ✅ Working | The **1930 and bank steps are shown and spoken the moment the screen opens**. Then calm questions, one at a time (skips anything already said), and a **complaint summary** to read aloud, copy, or share on WhatsApp, plus a link to cybercrime.gov.in. |
| **C. Practice (scam drill)** | ✅ Working | 3 pretend scam calls: **fake bank KYC, fake courier, fake "digital arrest"**. The app plays the scammer in a different voice; the user practises saying no. A friendly debrief names **exactly the warning sign the user fell for**, plus the ones they spotted. |

### Bonus features
- 📷 **Screenshot understanding**: reads the text in a photo of the message (needs an AI key).
- 🎧 **Voice note & call recording check**: upload a WhatsApp voice note or call recording (.opus, .ogg, .m4a, .mp3, .wav), or tap **Record a call on speaker**. The app converts it in the browser to a small 16 kHz WAV (first 90 s), the AI listens, shows **"What I heard"** (a transcript), and gives the same spoken Scam / Looks safe / Not sure answer. The safety rules also run on the transcript (needs a Gemini key).
- 💳 **UPI ID & phone number checker**: finds every UPI ID and phone number in a message, photo or recording (or one you type, like `sbi.refund.help@ybl`). It flags official-sounding words (refund, KYC, helpdesk), bank or company names on a personal UPI app ID, police words, random-looking IDs and "helpline" numbers from messages. It never says an ID is "safe" (there is no public owner lookup), and always reminds: *you never pay, scan or enter your PIN to receive money*. Works without AI.
- 🔗 **Link checker**: flags short links, look-alike bank or brand names (e.g. `sbi-kyc-update.xyz`), risky domain endings, IP addresses and missing https. Scam links are **never clickable** in the app.
- 🗣️ **Hinglish** + a **second Indian language (Tamil)**, for both voice and screen.
- ⚡ **Fast replies**: the fast AI model with a 9-second limit; a built-in rule engine answers instantly if the AI is slow or not set up.
- 🎤 **Voice navigation** on the home screen: say "check", "help" or "practice" (or जाँच / मदद / अभ्यास, சோதனை / உதவி / பயிற்சி).
- 🧓 **Made for 50+ users**: 20px+ text, 56–104px buttons, icon + word + colour for every verdict (never colour alone), dark mode, an always-visible **Call 1930** button, and a "Hear again" button on every screen.

## Safety rules (enforced in code, not just in the prompt)

Every AI reply goes through [`lib/safety.ts`](lib/safety.ts) before it is shown or spoken:
- Sentences that **ask for an OTP, PIN, CVV, password, or card/account number** are removed. Warnings like "never share your OTP" are kept.
- Advice to **install an app, share the screen, or move/send money** is removed.
- **Every phone number except 1930** and **every link except cybercrime.gov.in** is removed. The only help we point to is 1930, cybercrime.gov.in, or *the bank's number printed on your ATM card or passbook*.
- OTPs and card numbers the user types or says are **hidden before anything is sent to the AI**. In the drill, spoken codes are masked on screen.
- **We judge the message, not the person.** "My account is blocked, what do I do?" gets calm help, not a scam warning.
- Strong rule-engine evidence can never be overruled by a "looks safe" answer from the AI.
- Pretend-scammer lines in the drill can never contain a real number or link.

## How it works

```
 🎤 Voice (Web Speech API: hi-IN / en-IN / ta-IN)  or  ⌨️ text  or  📷 screenshot
                    │
                    ▼
   Next.js API route ──► Rule engine (EN/HI/Hinglish/TA keywords, link checker)
                    │            │ hints
                    ▼            ▼
             AI (Gemini or OpenAI, JSON output, 9 s limit)  ──(no key / slow)──► rule-only answer
                    │
                    ▼
        Safety filter (lib/safety.ts)  ──►  🔊 spoken answer + big card on screen
```

- **Frontend:** Next.js 15 + React 19, mobile-first CSS, no UI library.
- **Voice:** the browser's built-in `SpeechRecognition` and `speechSynthesis`. No extra app; it works in Chrome on Android.
- **AI:** Google Gemini (`gemini-3.5-flash-lite` by default) or OpenAI (`gpt-4o-mini`), called from the server only, so keys never reach the phone.
- **Works without an AI key:** the rule engine handles Parts A, B and C on its own (only screenshot and recording checks need AI).

| File | What's in it |
|------|--------------|
| `app/page.tsx` | Home: 3 big buttons + voice navigation |
| `app/check/page.tsx`, `app/api/check/route.ts` | Part A |
| `app/help/page.tsx`, `app/api/help/route.ts`, `lib/complaint.ts` | Part B |
| `app/drill/page.tsx`, `app/api/drill/route.ts`, `lib/scenarios.ts` | Part C |
| `lib/rules.ts` | Scam rule engine (English, Hindi, Hinglish, Tamil) |
| `lib/links.ts` | Link checker |
| `lib/upi.ts` | UPI ID and phone number checker |
| `lib/audio.ts` | Voice note / call recording: convert to WAV, record from the mic |
| `lib/safety.ts` | Safety filter |
| `lib/prompts.ts`, `lib/ai.ts` | AI prompts and client |
| `lib/speech.ts` | Voice in/out |
| `lib/i18n.ts` | All text in 3 languages |
| `tests/run.ts` | 62 checks for the rules, safety filter, links, complaint and drill |
| `samples/messages.md` | Test messages we wrote ourselves |

## How to run

Needs Node.js 18+.

```bash
npm install
cp .env.example .env.local     # then add GEMINI_API_KEY (or OPENAI_API_KEY); optional
npm run dev                    # open http://localhost:3000
npm test                       # runs the 62 logic checks (no key needed)
```

**On a phone:** open https://suraksha-saathi-voice.vercel.app in Chrome on Android. To host your own copy, import the repo on Vercel and add `GEMINI_API_KEY` (and `GEMINI_MODEL=gemini-3.5-flash-lite`) as environment variables. The mic needs HTTPS, which Vercel provides. On a laptop, use Chrome.

## Try it (success tests)
- **Part A:** paste any scam from [`samples/messages.md`](samples/messages.md). The verdict is spoken in a few seconds (instant in rule-only mode).
- **Part B:** open "I've been scammed". The 1930 and bank steps are spoken right away. Then say: *"I paid ₹5000 to a courier man on PhonePe 10 minutes ago, he called on WhatsApp, UPI id courierhelp@ybl, my bank is SBI"*. Amount, time, method, UPI ID, bank and contact are filled in automatically, and you get the summary.
- **Part C:** start the fake KYC call, reply "ok", then say a 6-digit number. The debrief names the warning sign you fell for.

## Data
All sample messages, names, numbers and links were written by us for testing. No real people's messages or numbers are used.
