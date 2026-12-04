// All on-screen and spoken text, in English, Hindi and Tamil.
// Short sentences, no jargon: the target user is 50-65 and reads little on screen.

export type Lang = "en" | "hi" | "ta";

export const LANGS: Record<Lang, { label: string; speech: string }> = {
  hi: { label: "हिंदी", speech: "hi-IN" },
  en: { label: "English", speech: "en-IN" },
  ta: { label: "தமிழ்", speech: "ta-IN" },
};

export const LANG_ORDER: Lang[] = ["hi", "en", "ta"];

type Dict = {
  appName: string;
  tagline: string;
  greet: string;
  listen: string;
  orChoose: string;
  orType: string;
  homeSpeech: string;
  btnCheck: string;
  btnCheckSub: string;
  btnHelp: string;
  btnHelpSub: string;
  btnDrill: string;
  btnDrillSub: string;
  call1930: string;
  call1930Sub: string;
  home: string;
  hearAgain: string;
  tapToSpeak: string;
  listening: string;
  micUnsupported: string;
  typeHere: string;
  send: string;
  thinking: string;
  sayWhere: string;
  notUnderstood: string;
  // Part A
  checkTitle: string;
  checkSpeech: string;
  checkPlaceholder: string;
  addPhoto: string;
  photoAdded: string;
  orAdd: string;
  addAudio: string;
  recordCall: string;
  recordTip: string;
  recordingNow: string;
  stopRecording: string;
  preparing: string;
  audioAdded: string;
  audioTrimmed: string;
  audioError: string;
  micDenied: string;
  removeMedia: string;
  listeningToClip: string;
  heardLabel: string;
  readLabel: string;
  removePhoto: string;
  verdictScam: string;
  verdictSafe: string;
  verdictUnsure: string;
  reasonLabel: string;
  nextLabel: string;
  checkAnother: string;
  linkTitle: string;
  payeeTitle: string;
  payeeHigh: string;
  payeeMedium: string;
  payeeInfo: string;
  payeeOfficial: string;
  linkHigh: string;
  linkMedium: string;
  linkLow: string;
  paidAlert: string;
  goHelp: string;
  helpAdviceTitle: string;
  questionLabel: string;
  aiOff: string;
  // Part B
  helpTitle: string;
  urgentTitle: string;
  urgentSpeech: string;
  urgentSteps: string[];
  callBank: string;
  callBankInfo: string;
  startQuestions: string;
  skip: string;
  noSecrets: string;
  summaryTitle: string;
  summaryIntro: string;
  readAloud: string;
  copy: string;
  copied: string;
  shareWA: string;
  openPortal: string;
  startOver: string;
  questionOf: (n: number, total: number) => string;
  notGiven: string;
  // Part C
  drillTitle: string;
  drillSpeech: string;
  practiceWarning: string;
  scammerLabel: string;
  youLabel: string;
  yourTurn: string;
  endCall: string;
  debriefTitle: string;
  fellFor: string;
  spotted: string;
  missed: string;
  greatJob: string;
  goodTry: string;
  tryAnother: string;
  hungUp: string;
  secretHidden: string;
};

export const T: Record<Lang, Dict> = {
  en: {
    appName: "Suraksha Saathi",
    tagline: "Your friend against phone scams",
    greet: "Namaste 🙏",
    listen: "Listen",
    orChoose: "Or choose",
    orType: "or type",
    homeSpeech:
      "Namaste. I am Suraksha Saathi. Tap the mic and say: check, if you got a strange message or call. Say: help, if you lost money. Say: practice, to practise saying no to scammers.",
    btnCheck: "Is this a scam?",
    btnCheckSub: "Check a message, call or photo",
    btnHelp: "I've been scammed",
    btnHelpSub: "Lost money? Get help now",
    btnDrill: "Practice",
    btnDrillSub: "Learn to say NO to scammers",
    call1930: "Call 1930",
    call1930Sub: "Free cyber fraud helpline",
    home: "Home",
    hearAgain: "Hear again",
    tapToSpeak: "Tap and speak",
    listening: "Listening… tap to stop",
    micUnsupported: "Voice is not available in this browser. Please type, or use your keyboard's mic button.",
    typeHere: "Or type here",
    send: "Send",
    thinking: "Checking…",
    sayWhere: "Say: check, help, or practice.",
    notUnderstood: "Sorry, I did not understand. Please say: check, help, or practice.",
    checkTitle: "Is this a scam?",
    checkSpeech: "Tap the mic and read out the message, or tell me about the call. You can also add a photo of the message, or a voice note or call recording.",
    checkPlaceholder: "Paste or type the message here",
    addPhoto: "Add photo of message",
    orAdd: "or add",
    addAudio: "Add voice note or call recording",
    recordCall: "Record a call on speaker",
    recordTip: "Put the call on speaker and hold the phone near. Tap Stop when done.",
    recordingNow: "Recording…",
    stopRecording: "Stop recording",
    preparing: "Getting the recording ready…",
    audioAdded: "Recording added",
    audioTrimmed: "Only the first 90 seconds will be checked.",
    audioError: "I could not open this recording. Please try another file.",
    micDenied: "I could not use the microphone. Please allow the mic in your browser.",
    removeMedia: "Remove",
    listeningToClip: "Listening to the recording…",
    heardLabel: "What I heard",
    readLabel: "What I read in the photo",
    photoAdded: "Photo added",
    removePhoto: "Remove photo",
    verdictScam: "SCAM",
    verdictSafe: "LOOKS SAFE",
    verdictUnsure: "NOT SURE",
    reasonLabel: "Why",
    nextLabel: "What to do",
    checkAnother: "Check another message",
    linkTitle: "Link check",
    payeeTitle: "UPI ID / number check",
    payeeHigh: "Fake-looking",
    payeeMedium: "Be careful",
    payeeInfo: "Can't tell who this is",
    payeeOfficial: "Official helpline",
    linkHigh: "Dangerous link",
    linkMedium: "Suspicious link",
    linkLow: "No problem found",
    paidAlert: "You may have already lost money. Call 1930 now, then call your bank.",
    goHelp: "Get help now",
    helpAdviceTitle: "What to do",
    questionLabel: "One question",
    aiOff: "Running in basic mode (no AI key). Checks use built-in safety rules.",
    helpTitle: "I've been scammed",
    urgentTitle: "Do this now",
    urgentSpeech:
      "Don't worry, you did the right thing. Do this now. First, call 1930. It is the free government cyber fraud helpline. Second, call your bank on the number printed on the back of your ATM card or passbook, and ask them to block your card and UPI. Do not reply to the scammer. Then I will help you write your complaint.",
    urgentSteps: [
      "Call 1930 now. It is free. Calling fast can stop your money.",
      "Call your bank. Use the number on the back of your ATM card or passbook. Ask them to block your card and UPI.",
      "Do not reply to the scammer. Do not pay anyone who promises to get your money back.",
      "Then report at cybercrime.gov.in. I will write the complaint for you.",
    ],
    callBank: "Call your bank",
    callBankInfo: "Use only the number printed on the back of your ATM card or in your passbook. Never use a number from a message or Google search.",
    startQuestions: "Write my complaint",
    skip: "Skip",
    noSecrets: "Never tell anyone your OTP, PIN, password or full card number. Not even here.",
    summaryTitle: "Your complaint summary",
    summaryIntro: "Here is your complaint. Read it out on the 1930 call, or share it with your family.",
    readAloud: "Read aloud",
    copy: "Copy",
    copied: "Copied!",
    shareWA: "Share on WhatsApp",
    openPortal: "Open cybercrime.gov.in",
    startOver: "Start again",
    questionOf: (n, total) => `Question ${n} of ${total}`,
    notGiven: "Not known",
    drillTitle: "Scam practice",
    drillSpeech: "Choose a practice call. I will act like a scammer. You practise saying no.",
    practiceWarning: "This is only practice. Never say your real OTP, PIN or bank details, even here.",
    scammerLabel: "Pretend scammer",
    youLabel: "You",
    yourTurn: "Your turn. What will you say?",
    endCall: "Cut the call",
    debriefTitle: "How did you do?",
    fellFor: "You fell for",
    spotted: "You spotted",
    missed: "Warning signs in this call",
    greatJob: "Well done! You said no and cut the call. That is exactly right.",
    goodTry: "Good try. Real scammers sound just like this. Next time, say no and cut the call.",
    tryAnother: "Practise another call",
    hungUp: "Call ended.",
    secretHidden: "[number hidden]",
  },
  hi: {
    appName: "सुरक्षा साथी",
    tagline: "फ़ोन धोखाधड़ी से बचाने वाला आपका साथी",
    greet: "नमस्ते 🙏",
    listen: "सुनें",
    orChoose: "या चुनें",
    orType: "या लिखें",
    homeSpeech:
      "नमस्ते। मैं सुरक्षा साथी हूँ। माइक दबाइए और बोलिए: जाँच, अगर कोई अजीब मैसेज या कॉल आया है। बोलिए: मदद, अगर पैसे चले गए हैं। बोलिए: अभ्यास, धोखेबाज़ों को मना करना सीखने के लिए।",
    btnCheck: "क्या यह धोखा है?",
    btnCheckSub: "मैसेज, कॉल या फ़ोटो जाँचें",
    btnHelp: "मेरे साथ धोखा हुआ",
    btnHelpSub: "पैसे गए? अभी मदद लें",
    btnDrill: "अभ्यास",
    btnDrillSub: "धोखेबाज़ को ना कहना सीखें",
    call1930: "1930 पर कॉल करें",
    call1930Sub: "मुफ़्त साइबर धोखाधड़ी हेल्पलाइन",
    home: "होम",
    hearAgain: "फिर से सुनें",
    tapToSpeak: "दबाइए और बोलिए",
    listening: "सुन रहा हूँ… रोकने के लिए दबाएँ",
    micUnsupported: "इस ब्राउज़र में आवाज़ नहीं चलती। कृपया लिखें, या कीबोर्ड का माइक बटन दबाएँ।",
    typeHere: "या यहाँ लिखें",
    send: "भेजें",
    thinking: "जाँच हो रही है…",
    sayWhere: "बोलिए: जाँच, मदद, या अभ्यास।",
    notUnderstood: "माफ़ कीजिए, समझ नहीं आया। कृपया बोलिए: जाँच, मदद, या अभ्यास।",
    checkTitle: "क्या यह धोखा है?",
    checkSpeech: "माइक दबाइए और मैसेज पढ़कर सुनाइए, या कॉल के बारे में बताइए। आप मैसेज की फ़ोटो, वॉइस नोट या कॉल रिकॉर्डिंग भी डाल सकते हैं।",
    checkPlaceholder: "मैसेज यहाँ लिखें या चिपकाएँ",
    addPhoto: "मैसेज की फ़ोटो डालें",
    orAdd: "या डालें",
    addAudio: "वॉइस नोट या कॉल रिकॉर्डिंग डालें",
    recordCall: "स्पीकर पर कॉल रिकॉर्ड करें",
    recordTip: "कॉल को स्पीकर पर रखें और फ़ोन पास रखें। हो जाए तो रोकें दबाएँ।",
    recordingNow: "रिकॉर्ड हो रहा है…",
    stopRecording: "रिकॉर्डिंग रोकें",
    preparing: "रिकॉर्डिंग तैयार हो रही है…",
    audioAdded: "रिकॉर्डिंग लग गई",
    audioTrimmed: "सिर्फ़ पहले 90 सेकंड जाँचे जाएँगे।",
    audioError: "यह रिकॉर्डिंग खुल नहीं पाई। कृपया दूसरी फ़ाइल डालें।",
    micDenied: "माइक नहीं चल पाया। कृपया ब्राउज़र में माइक की अनुमति दें।",
    removeMedia: "हटाएँ",
    listeningToClip: "रिकॉर्डिंग सुन रहा हूँ…",
    heardLabel: "मैंने क्या सुना",
    readLabel: "फ़ोटो में मैंने क्या पढ़ा",
    photoAdded: "फ़ोटो लग गई",
    removePhoto: "फ़ोटो हटाएँ",
    verdictScam: "धोखा है",
    verdictSafe: "ठीक लगता है",
    verdictUnsure: "पक्का नहीं",
    reasonLabel: "क्यों",
    nextLabel: "क्या करें",
    checkAnother: "दूसरा मैसेज जाँचें",
    linkTitle: "लिंक की जाँच",
    payeeTitle: "UPI ID / नंबर की जाँच",
    payeeHigh: "नकली लगती है",
    payeeMedium: "सावधान रहें",
    payeeInfo: "पता नहीं यह किसकी है",
    payeeOfficial: "असली हेल्पलाइन",
    linkHigh: "ख़तरनाक लिंक",
    linkMedium: "शक वाला लिंक",
    linkLow: "कोई दिक्कत नहीं मिली",
    paidAlert: "हो सकता है आपके पैसे जा चुके हों। अभी 1930 पर कॉल करें, फिर अपने बैंक को कॉल करें।",
    goHelp: "अभी मदद लें",
    helpAdviceTitle: "क्या करें",
    questionLabel: "एक सवाल",
    aiOff: "बेसिक मोड चल रहा है (AI चाबी नहीं है)। जाँच सुरक्षा नियमों से हो रही है।",
    helpTitle: "मेरे साथ धोखा हुआ",
    urgentTitle: "अभी यह करें",
    urgentSpeech:
      "घबराइए मत, आपने सही किया। अभी यह करें। पहले, 1930 पर कॉल करें। यह सरकार की मुफ़्त साइबर धोखाधड़ी हेल्पलाइन है। फिर, अपने ए टी एम कार्ड के पीछे या पासबुक में लिखे नंबर पर बैंक को कॉल करें, और कार्ड और यू पी आई बंद करवाएँ। धोखेबाज़ को जवाब मत दीजिए। फिर मैं आपकी शिकायत लिखने में मदद करूँगा।",
    urgentSteps: [
      "अभी 1930 पर कॉल करें। यह मुफ़्त है। जल्दी कॉल करने से पैसे रुक सकते हैं।",
      "अपने बैंक को कॉल करें। ATM कार्ड के पीछे या पासबुक में लिखा नंबर ही लें। कार्ड और UPI बंद करवाएँ।",
      "धोखेबाज़ को जवाब न दें। पैसे वापस दिलाने का वादा करने वाले किसी को पैसे न दें।",
      "फिर cybercrime.gov.in पर शिकायत करें। शिकायत मैं लिख दूँगा।",
    ],
    callBank: "बैंक को कॉल करें",
    callBankInfo: "सिर्फ़ ATM कार्ड के पीछे या पासबुक में लिखा नंबर इस्तेमाल करें। मैसेज या गूगल पर मिला नंबर कभी नहीं।",
    startQuestions: "मेरी शिकायत लिखें",
    skip: "छोड़ें",
    noSecrets: "अपना OTP, PIN, पासवर्ड या पूरा कार्ड नंबर किसी को न बताएँ। यहाँ भी नहीं।",
    summaryTitle: "आपकी शिकायत",
    summaryIntro: "यह रही आपकी शिकायत। 1930 कॉल पर इसे पढ़कर सुनाएँ, या परिवार को भेजें।",
    readAloud: "पढ़कर सुनाएँ",
    copy: "कॉपी करें",
    copied: "कॉपी हो गया!",
    shareWA: "WhatsApp पर भेजें",
    openPortal: "cybercrime.gov.in खोलें",
    startOver: "फिर से शुरू करें",
    questionOf: (n, total) => `सवाल ${n} / ${total}`,
    notGiven: "पता नहीं",
    drillTitle: "धोखे से बचने का अभ्यास",
    drillSpeech: "एक अभ्यास कॉल चुनिए। मैं धोखेबाज़ बनकर बात करूँगा। आप ना कहने का अभ्यास कीजिए।",
    practiceWarning: "यह सिर्फ़ अभ्यास है। अपना असली OTP, PIN या बैंक जानकारी कभी न बोलें, यहाँ भी नहीं।",
    scammerLabel: "नकली धोखेबाज़",
    youLabel: "आप",
    yourTurn: "आपकी बारी। आप क्या कहेंगे?",
    endCall: "कॉल काटें",
    debriefTitle: "आपने कैसा किया?",
    fellFor: "आप इसमें फँस गए",
    spotted: "आपने यह पकड़ा",
    missed: "इस कॉल के ख़तरे के संकेत",
    greatJob: "शाबाश! आपने ना कहा और कॉल काट दी। बिल्कुल सही।",
    goodTry: "अच्छी कोशिश। असली धोखेबाज़ ऐसे ही बात करते हैं। अगली बार ना कहिए और कॉल काट दीजिए।",
    tryAnother: "दूसरी कॉल का अभ्यास करें",
    hungUp: "कॉल ख़त्म।",
    secretHidden: "[नंबर छिपाया]",
  },
  ta: {
    appName: "சுரக்ஷா சாத்தி",
    tagline: "தொலைபேசி மோசடியிலிருந்து காக்கும் உங்கள் நண்பன்",
    greet: "வணக்கம் 🙏",
    listen: "கேளுங்கள்",
    orChoose: "அல்லது தேர்ந்தெடுங்கள்",
    orType: "அல்லது தட்டச்சு",
    homeSpeech:
      "வணக்கம். நான் சுரக்ஷா சாத்தி. மைக்கை அழுத்தி சொல்லுங்கள்: சோதனை, சந்தேகமான மெசேஜ் அல்லது அழைப்பு வந்தால். சொல்லுங்கள்: உதவி, பணம் போயிருந்தால். சொல்லுங்கள்: பயிற்சி, மோசடிக்காரர்களிடம் முடியாது என்று சொல்லப் பழக.",
    btnCheck: "இது மோசடியா?",
    btnCheckSub: "மெசேஜ், அழைப்பு அல்லது படம் சோதிக்க",
    btnHelp: "நான் ஏமாற்றப்பட்டேன்",
    btnHelpSub: "பணம் போனதா? இப்போதே உதவி",
    btnDrill: "பயிற்சி",
    btnDrillSub: "மோசடிக்காரரிடம் முடியாது என்று சொல்லப் பழகுங்கள்",
    call1930: "1930 அழைக்கவும்",
    call1930Sub: "இலவச சைபர் மோசடி உதவி எண்",
    home: "முகப்பு",
    hearAgain: "மீண்டும் கேட்க",
    tapToSpeak: "அழுத்திப் பேசுங்கள்",
    listening: "கேட்கிறேன்… நிறுத்த அழுத்தவும்",
    micUnsupported: "இந்த உலாவியில் குரல் வசதி இல்லை. தட்டச்சு செய்யுங்கள், அல்லது கீபோர்டின் மைக் பொத்தானைப் பயன்படுத்துங்கள்.",
    typeHere: "அல்லது இங்கே தட்டச்சு செய்யுங்கள்",
    send: "அனுப்பு",
    thinking: "சோதிக்கிறேன்…",
    sayWhere: "சொல்லுங்கள்: சோதனை, உதவி, அல்லது பயிற்சி.",
    notUnderstood: "மன்னிக்கவும், புரியவில்லை. சொல்லுங்கள்: சோதனை, உதவி, அல்லது பயிற்சி.",
    checkTitle: "இது மோசடியா?",
    checkSpeech: "மைக்கை அழுத்தி மெசேஜைப் படியுங்கள், அல்லது அழைப்பைப் பற்றிச் சொல்லுங்கள். மெசேஜின் படம், குரல் பதிவு அல்லது அழைப்புப் பதிவையும் சேர்க்கலாம்.",
    checkPlaceholder: "மெசேஜை இங்கே ஒட்டவும் அல்லது தட்டச்சு செய்யவும்",
    addPhoto: "மெசேஜ் படத்தைச் சேர்க்க",
    orAdd: "அல்லது சேர்க்க",
    addAudio: "குரல் பதிவு அல்லது அழைப்புப் பதிவைச் சேர்க்க",
    recordCall: "ஸ்பீக்கரில் அழைப்பைப் பதிவு செய்ய",
    recordTip: "அழைப்பை ஸ்பீக்கரில் வைத்து போனை அருகில் வையுங்கள். முடிந்ததும் நிறுத்து அழுத்துங்கள்.",
    recordingNow: "பதிவாகிறது…",
    stopRecording: "பதிவை நிறுத்து",
    preparing: "பதிவைத் தயார் செய்கிறேன்…",
    audioAdded: "பதிவு சேர்க்கப்பட்டது",
    audioTrimmed: "முதல் 90 விநாடிகள் மட்டுமே சோதிக்கப்படும்.",
    audioError: "இந்தப் பதிவைத் திறக்க முடியவில்லை. வேறு கோப்பை முயற்சிக்கவும்.",
    micDenied: "மைக்கைப் பயன்படுத்த முடியவில்லை. உலாவியில் மைக் அனுமதி கொடுங்கள்.",
    removeMedia: "நீக்கு",
    listeningToClip: "பதிவைக் கேட்கிறேன்…",
    heardLabel: "நான் கேட்டது",
    readLabel: "படத்தில் நான் படித்தது",
    photoAdded: "படம் சேர்க்கப்பட்டது",
    removePhoto: "படத்தை நீக்கு",
    verdictScam: "மோசடி",
    verdictSafe: "பாதுகாப்பாகத் தெரிகிறது",
    verdictUnsure: "உறுதியாகத் தெரியவில்லை",
    reasonLabel: "ஏன்",
    nextLabel: "என்ன செய்வது",
    checkAnother: "இன்னொரு மெசேஜ் சோதிக்க",
    linkTitle: "இணைப்புச் சோதனை",
    payeeTitle: "UPI ID / எண் சோதனை",
    payeeHigh: "போலியாகத் தெரிகிறது",
    payeeMedium: "கவனமாக இருங்கள்",
    payeeInfo: "இது யாருடையது என்று தெரியவில்லை",
    payeeOfficial: "அதிகாரப்பூர்வ உதவி எண்",
    linkHigh: "ஆபத்தான இணைப்பு",
    linkMedium: "சந்தேகமான இணைப்பு",
    linkLow: "பிரச்சனை எதுவும் இல்லை",
    paidAlert: "உங்கள் பணம் ஏற்கனவே போயிருக்கலாம். இப்போதே 1930 அழையுங்கள், பிறகு உங்கள் வங்கியை அழையுங்கள்.",
    goHelp: "இப்போதே உதவி",
    helpAdviceTitle: "என்ன செய்வது",
    questionLabel: "ஒரு கேள்வி",
    aiOff: "அடிப்படை முறை (AI சாவி இல்லை). பாதுகாப்பு விதிகள் மூலம் சோதிக்கிறது.",
    helpTitle: "நான் ஏமாற்றப்பட்டேன்",
    urgentTitle: "இப்போதே இதைச் செய்யுங்கள்",
    urgentSpeech:
      "கவலைப்படாதீர்கள், சரியானதைச் செய்தீர்கள். இப்போதே இதைச் செய்யுங்கள். முதலில், 1930 அழையுங்கள். இது அரசின் இலவச சைபர் மோசடி உதவி எண். அடுத்து, உங்கள் ஏ டி எம் கார்டின் பின்னால் அல்லது பாஸ்புக்கில் உள்ள எண்ணில் வங்கியை அழைத்து, கார்டையும் யு பி ஐ யையும் முடக்கச் சொல்லுங்கள். மோசடிக்காரருக்குப் பதில் சொல்லாதீர்கள். பிறகு உங்கள் புகாரை எழுத நான் உதவுகிறேன்.",
    urgentSteps: [
      "இப்போதே 1930 அழையுங்கள். இது இலவசம். விரைவாக அழைத்தால் பணத்தை நிறுத்தலாம்.",
      "உங்கள் வங்கியை அழையுங்கள். ATM கார்டின் பின்னால் அல்லது பாஸ்புக்கில் உள்ள எண்ணை மட்டும் பயன்படுத்துங்கள். கார்டையும் UPI-யையும் முடக்கச் சொல்லுங்கள்.",
      "மோசடிக்காரருக்குப் பதில் சொல்லாதீர்கள். பணத்தைத் திரும்பப் பெற்றுத் தருவதாகச் சொல்பவருக்குப் பணம் கொடுக்காதீர்கள்.",
      "பிறகு cybercrime.gov.in இல் புகார் செய்யுங்கள். புகாரை நான் எழுதித் தருகிறேன்.",
    ],
    callBank: "வங்கியை அழைக்க",
    callBankInfo: "ATM கார்டின் பின்னால் அல்லது பாஸ்புக்கில் உள்ள எண்ணை மட்டும் பயன்படுத்துங்கள். மெசேஜ் அல்லது கூகுளில் கிடைத்த எண்ணை ஒருபோதும் வேண்டாம்.",
    startQuestions: "என் புகாரை எழுது",
    skip: "தவிர்",
    noSecrets: "உங்கள் OTP, PIN, கடவுச்சொல் அல்லது முழு கார்டு எண்ணை யாரிடமும் சொல்லாதீர்கள். இங்கேயும் வேண்டாம்.",
    summaryTitle: "உங்கள் புகார் சுருக்கம்",
    summaryIntro: "இதோ உங்கள் புகார். 1930 அழைப்பில் இதைப் படியுங்கள், அல்லது குடும்பத்தினருக்கு அனுப்புங்கள்.",
    readAloud: "படித்துக் காட்டு",
    copy: "நகலெடு",
    copied: "நகலெடுக்கப்பட்டது!",
    shareWA: "WhatsApp-இல் அனுப்பு",
    openPortal: "cybercrime.gov.in திற",
    startOver: "மீண்டும் தொடங்கு",
    questionOf: (n, total) => `கேள்வி ${n} / ${total}`,
    notGiven: "தெரியவில்லை",
    drillTitle: "மோசடிப் பயிற்சி",
    drillSpeech: "ஒரு பயிற்சி அழைப்பைத் தேர்ந்தெடுங்கள். நான் மோசடிக்காரர் போல் பேசுவேன். நீங்கள் முடியாது என்று சொல்லிப் பழகுங்கள்.",
    practiceWarning: "இது பயிற்சி மட்டுமே. உங்கள் உண்மையான OTP, PIN அல்லது வங்கி விவரங்களை ஒருபோதும் சொல்லாதீர்கள், இங்கேயும் வேண்டாம்.",
    scammerLabel: "போலி மோசடிக்காரர்",
    youLabel: "நீங்கள்",
    yourTurn: "உங்கள் முறை. என்ன சொல்வீர்கள்?",
    endCall: "அழைப்பைத் துண்டி",
    debriefTitle: "நீங்கள் எப்படிச் செய்தீர்கள்?",
    fellFor: "இதில் நீங்கள் ஏமாந்தீர்கள்",
    spotted: "நீங்கள் கண்டுபிடித்தது",
    missed: "இந்த அழைப்பின் எச்சரிக்கை அறிகுறிகள்",
    greatJob: "அருமை! முடியாது என்று சொல்லி அழைப்பைத் துண்டித்தீர்கள். அதுதான் சரி.",
    goodTry: "நல்ல முயற்சி. உண்மையான மோசடிக்காரர்களும் இப்படித்தான் பேசுவார்கள். அடுத்த முறை முடியாது என்று சொல்லி அழைப்பைத் துண்டியுங்கள்.",
    tryAnother: "இன்னொரு அழைப்பைப் பழகு",
    hungUp: "அழைப்பு முடிந்தது.",
    secretHidden: "[எண் மறைக்கப்பட்டது]",
  },
};

// Words used to understand short spoken answers.
export const YES_WORDS = /\b(yes|yeah|yep|haan|ha|han|haa|ji|jee|sahi|ok|okay)\b|हाँ|हां|जी|ஆம்|ஆமா|சரி/i;
export const NO_WORDS = /\b(no|nope|nahi|nahin|na|nai|never)\b|नहीं|மாட்டேன்|இல்லை|வேண்டாம்|முடியாது/i;
