import { retrievePlaybook } from './knowledge.js';
// Ordered steps drive both the interactive practice editors and live screen observations.
export const steps = [
  ['text', 0, 'Open Text on the left of the editor.', 'எடிட்டரின் இடப்புறத்தில் Text என்பதைத் திறக்கவும்.', 'एडिटर की बाईं ओर Text खोलें।'],
  ['heading', 0, 'Choose Add a heading.', 'Add a heading என்பதைத் தேர்வு செய்யவும்.', 'Add a heading चुनें।'],
  ['headingText', 0, 'Type “{copy}” into the heading.', 'தலைப்பில் “{copy}” என்று உள்ளிடவும்.', 'हेडिंग में “{copy}” लिखें।'],
  ['size', 1, 'Choose a larger font size for the heading.', 'தலைப்புக்கு பெரிய எழுத்தளவைத் தேர்ந்தெடுக்கவும்.', 'हेडिंग के लिए बड़ा फ़ॉन्ट साइज़ चुनें।'],
  ['color', 1, 'Open Text colour and choose a colour for your heading.', 'Text colour திறந்து தலைப்புக்கு ஒரு நிறத்தைத் தேர்வு செய்யவும்.', 'Text colour खोलें और हेडिंग का रंग चुनें।'],
  ['offer', 2, 'Open Text and add a second text box for the offer.', 'Text திறந்து சலுகைக்கு இரண்டாவது உரைப் பெட்டியைச் சேர்க்கவும்.', 'Text खोलें और ऑफ़र के लिए दूसरा टेक्स्ट बॉक्स जोड़ें।'],
  ['offerText', 2, 'Type your offer, “{copy}”, in that box.', 'அந்தப் பெட்டியில் “{copy}” என்ற சலுகையை உள்ளிடவும்.', 'उस बॉक्स में अपना ऑफ़र “{copy}” लिखें।'],
  ['align', 3, 'Choose centre alignment for the poster text.', 'போஸ்டர் உரையை நடுவில் சீரமைக்கவும்.', 'पोस्टर के टेक्स्ट को बीच में अलाइन करें।'],
  ['share', 4, 'Open Share at the top of the editor.', 'மேலே உள்ள Share என்பதைத் திறக்கவும்.', 'ऊपर Share खोलें।'],
  ['download', 4, 'Choose Download in the Share menu.', 'Share பட்டியலில் Download என்பதைத் தேர்வு செய்யவும்.', 'Share मेन्यू में Download चुनें।'],
  ['png', 4, 'Select PNG as the file type for Instagram.', 'Instagram-க்கு கோப்பு வகையாக PNG என்பதைத் தேர்வு செய்யவும்.', 'Instagram के लिए फ़ाइल का प्रकार PNG चुनें।'],
  ['export', 4, 'Press Download to save your poster.', 'போஸ்டரைச் சேமிக்க Download அழுத்தவும்.', 'अपना पोस्टर सेव करने के लिए Download दबाएँ।'],
];

const crmSteps = [
  ['customers', 0, 'Tap Customers on the left sidebar.', 'இடப்புறத்தில் உள்ள Customers என்பதைத் தட்டவும்.', 'बाईं ओर Customers पर क्लिक करें।'],
  ['newLead', 1, 'Click New Lead at the top right.', 'மேல் வலதுபுறத்தில் New Lead என்பதைக் கிளிக் செய்யவும்.', 'ऊपर दाईं ओर New Lead पर क्लिक करें।'],
  ['leadName', 2, 'Type “{copy}” into the Customer Name box.', 'Customer Name பெட்டியில் “{copy}” என உள்ளிடவும்.', 'Customer Name बॉक्स में “{copy}” लिखें।'],
  ['leadPhone', 3, 'Enter “{copy}” into the Phone Number box.', 'Phone Number பெட்டியில் “{copy}” என உள்ளிடவும்.', 'Phone Number बॉक्स में “{copy}” लिखें।'],
  ['followup', 4, 'Pick a Follow-up date for this lead.', 'இந்த வாடிக்கையாளருக்கு Follow-up தேதியைத் தேர்ந்தெடுக்கவும்.', 'इस लीड के लिए Follow-up तारीख चुनें।'],
  ['saveLead', 4, 'Click Save Lead to record the customer.', 'வாடிக்கையாளரைச் சேமிக்க Save Lead என்பதைக் கிளிக் செய்யவும்.', 'कस्टमर सेव करने के लिए Save Lead दबाएँ।'],
];

const videoSteps = [
  ['media', 0, 'Open Media Pool on the left panel.', 'இடப்புறத்தில் Media Pool என்பதைத் திறக்கவும்.', 'बाईं ओर Media Pool खोलें।'],
  ['importClip', 1, 'Click Add to Timeline to place your clip.', 'கிளிப்பைச் சேர்க்க Add to Timeline என்பதைக் கிளிக் செய்யவும்.', 'क्लिप जोड़ने के लिए Add to Timeline दबाएँ।'],
  ['blade', 2, 'Select the Blade tool in the timeline toolbar.', 'கருவிப்பட்டியில் Blade tool என்பதைத் தேர்வு செய்யவும்.', 'टूलबार में Blade tool चुनें।'],
  ['cutClip', 3, 'Click on the video clip in the timeline to cut it.', 'வெட்டுவதற்கு டைம்லைனில் உள்ள வீடியோ கிளிப்பைக் கிளிக் செய்யவும்.', 'क्लिप काटने के लिए टाइमलाइन पर वीडियो क्लिप पर क्लिक करें।'],
  ['quality', 4, 'Choose 1080p MP4 as the export preset.', 'ஏற்றுமதி வடிவமாக 1080p MP4 என்பதைத் தேர்வு செய்யவும்.', 'एक्सपोर्ट फ़ॉर्मेट के लिए 1080p MP4 चुनें।'],
  ['exportVideo', 4, 'Click Export Video to render your edited clip.', 'திருத்திய வீடியோவைச் சேமிக்க Export Video அழுத்தவும்.', 'अपना वीडियो सेव करने के लिए Export Video दबाएँ।'],
];

const anySteps = [
  ['custom', 0, 'I see your shared screen! Tell me what you want to do next and I’ll highlight the exact control for you.', 'உங்கள் பகிரப்பட்ட திரை தெரிகிறது! அடுத்து என்ன செய்ய வேண்டும் என்று சொல்லுங்கள், சரியான பொத்தானைக் காட்டுகிறேன்.', 'आपकी शेयर की गई स्क्रीन दिख रही है! बताएँ कि आगे क्या करना है, मैं सही बटन हाइलाइट कर दूँगा।'],
];

export const workflows = {
  canva: {
    id: 'canva',
    label: 'Design · Canva',
    title: 'Design a Diwali sale poster',
    quickGoal: 'Make a Diwali sale poster',
    steps,
    askSteps: ['headingText', 'offerText'],
    milestones: {
      en: ['Add heading', 'Style text', 'Add offer', 'Align poster', 'Download PNG'],
      ta: ['தலைப்பு', 'எழுத்து வடிவம்', 'சலுகை', 'சீரமைப்பு', 'PNG பதிவிறக்கம்'],
      hi: ['हेडिंग', 'टेक्स्ट सजाएँ', 'ऑफ़र', 'अलाइन करें', 'PNG डाउनलोड'],
    },
    goalPattern: /poster|diwali|deepavali|sale|offer|banner|flyer|shop|canva|design|kadai|dukaan|dukan|போஸ்டர்|சுவரொட்டி|தீபாவளி|சலுகை|போஸ்டர|கடை|पोस्टर|दिवाली|दीपावली|सेल|ऑफ़र|ऑफर|दुकान/iu,
  },
  crm: {
    id: 'crm',
    label: 'CRM · Salesforce / Zoho',
    title: 'Add a customer lead & follow-up',
    quickGoal: 'Add a new customer lead in CRM',
    steps: crmSteps,
    askSteps: ['leadName', 'leadPhone'],
    milestones: {
      en: ['Open Customers', 'Start New Lead', 'Enter Name', 'Add Phone', 'Save Follow-up'],
      ta: ['வாடிக்கையாளர்கள்', 'புதிய லீட்', 'பெயர்', 'தொலைபேசி', 'சேமிக்கவும்'],
      hi: ['कस्टमर्स खोलें', 'नया लीड', 'नाम लिखें', 'फ़ोन जोड़ें', 'फ़ॉलो-अप सेव'],
    },
    goalPattern: /crm|lead|customer|client|sales|salesforce|zoho|contact|follow|account|வாடிக்கையாளர்|லீட்|கஸ்டமர்|कस्टमर|लीड|ग्राहक|सेल्स/iu,
  },
  video: {
    id: 'video',
    label: 'Video · DaVinci / Premiere',
    title: 'Trim a video clip & export',
    quickGoal: 'Cut a video clip and export it',
    steps: videoSteps,
    askSteps: [],
    milestones: {
      en: ['Open Media', 'Add to Timeline', 'Pick Blade Tool', 'Cut Clip', 'Export 1080p'],
      ta: ['மீடியா பூல்', 'டைம்லைன்', 'பிளேடு கருவி', 'கிளிப் வெட்டு', '1080p ஏற்றுமதி'],
      hi: ['मीडिया पूल', 'टाइमलाइन', 'ब्लेड टूल', 'क्लिप काटें', '1080p एक्सपोर्ट'],
    },
    goalPattern: /video|clip|cut|trim|edit|davinci|premiere|blade|timeline|export|reel|வீடியோ|கிளிப்|வெட்டு|वीडियो|क्लिप|काट|एडिट/iu,
  },
  any: {
    id: 'any',
    label: 'Any Software · Live',
    title: 'Coach me on any app or screen',
    quickGoal: 'Help me finish my task on this screen',
    steps: anySteps,
    askSteps: [],
    milestones: {
      en: ['State Goal', 'Share Screen', 'Spot Control', 'Follow Step', 'Complete Task'],
      ta: ['இலக்கு', 'திரை பகிர்வு', 'பொத்தான் அடையாளம்', 'படி பின்பற்று', 'முடிந்தது'],
      hi: ['लक्ष्य बताएँ', 'स्क्रीन शेयर', 'कंट्रोल पहचानें', 'चरण पूरा करें', 'कार्य पूर्ण'],
    },
    goalPattern: /\S+/u,
  },
};

export function getSteps(session) {
  return (workflows[session?.workflow] || workflows.canva).steps;
}
export function getMilestones(workflowId, lang) {
  const wf = workflows[workflowId] || workflows.canva;
  return wf.milestones[lang] || wf.milestones.en;
}

const strings = {
  ready: ['Ready to learn step by step?', 'படிப்படியாகக் கற்றுக்கொள்ளத் தயாரா?', 'कदम दर कदम सीखने के लिए तैयार हैं?'],
  goal: ['What would you like to do in this software? Say your goal, type it, or pick the quick task below.', 'இந்த மென்பொருளில் என்ன செய்ய வேண்டும்? சொல்லுங்கள், எழுதுங்கள் அல்லது கீழே தேர்வு செய்யுங்கள்.', 'आप इस सॉफ़्टवेयर में क्या करना चाहते हैं? बोलें, लिखें या नीचे दिया कार्य चुनें।'],
  scope: ['Say your task for this workspace, or choose the quick task below to begin.', 'இந்தப் பணியைச் சொல்லுங்கள் அல்லது தொடங்க கீழே தேர்வு செய்யுங்கள்.', 'इस कार्य के बारे में बोलें या शुरू करने के लिए नीचे चुनें।'],
  askHeading: ['What heading should go on your poster?', 'உங்கள் போஸ்டரின் தலைப்பு என்ன?', 'पोस्टर की हेडिंग क्या होनी चाहिए?'],
  askOffer: ['What offer should your customers see?', 'உங்கள் வாடிக்கையாளர்களுக்கு என்ன சலுகை?', 'ग्राहकों को कौन सा ऑफ़र दिखना चाहिए?'],
  askLeadName: ['What is the customer’s name?', 'வாடிக்கையாளரின் பெயர் என்ன?', 'कस्टमर का नाम क्या है?'],
  askLeadPhone: ['What is their phone number?', 'அவர்களின் தொலைபேசி எண் என்ன?', 'उनका फ़ोन नंबर क्या है?'],
  confirm: ['I heard “{copy}”. Is that right?', '“{copy}” என்று கேட்டேன். சரியா?', 'मैंने “{copy}” सुना। क्या यह सही है?'],
  wrong: ['That’s Elements. We need Text, it’s highlighted on the left.', 'இது Elements. நமக்கு Text வேண்டும், இடப்புறத்தில் கோடிட்டுக் காட்டப்பட்டுள்ளது.', 'यह Elements है। हमें Text चाहिए, बाईं ओर हाइलाइट किया गया है।'],
  wrongReports: ['That’s Reports. We need Customers, it’s highlighted on the left.', 'இது Reports. நமக்கு Customers வேண்டும், இடப்புறத்தில் கோடிட்டுக் காட்டப்பட்டுள்ளது.', 'यह Reports है। हमें Customers चाहिए, बाईं ओर हाइलाइट किया गया है।'],
  wrongEmail: ['That’s the Email box. Phone goes in the Phone Number box, I’ve highlighted it.', 'அது Email பெட்டி. தொலைபேசி எண்ணை Phone Number பெட்டியில் உள்ளிடவும், அது கோடிட்டுக் காட்டப்பட்டுள்ளது.', 'यह Email बॉक्स है। फ़ोन नंबर Phone Number बॉक्स में डालें, मैंने उसे हाइलाइट किया है।'],
  wrongSelect: ['That’s the Selection tool. We need the Blade tool, I’ve highlighted it.', 'அது Selection கருவி. நமக்கு Blade tool வேண்டும், அதை கோடிட்டுக் காட்டியுள்ளேன்.', 'यह Selection टूल है। हमें Blade tool चाहिए, मैंने उसे हाइलाइट किया है।'],
  popup: ['Close this pop-up first. I’ve highlighted the close button.', 'முதலில் இந்த பாப்-அப்பை மூடவும். மூடும் பொத்தான் கோடிட்டுக் காட்டப்பட்டுள்ளது.', 'पहले यह पॉप-अप बंद करें। मैंने बंद करने का बटन हाइलाइट किया है।'],
  tryAgain: ['Let’s stay on this step.', 'இந்தப் படியை முதலில் முடிக்கலாம்.', 'पहले यह चरण पूरा करें।'],
  confirmHelp: ['Choose Yes to use this text, or Change text to try again.', 'சரியெனில் Yes அழுத்தவும். மாற்ற Change text அழுத்தவும்.', 'सही है तो Yes चुनें। बदलने के लिए Change text चुनें।'],
  mismatch: ['The text differs from what you confirmed. Open the box again and use “{copy}”.', 'நீங்கள் உறுதிசெய்த உரை வேறாக உள்ளது. பெட்டியை மீண்டும் திறந்து “{copy}” என உள்ளிடவும்.', 'यह तय किए गए टेक्स्ट से अलग है। बॉक्स फिर खोलें और “{copy}” लिखें।'],
  done: ['Your Diwali poster is ready. You added “{heading}”, included “{offer}”, and finished the PNG download step.', 'உங்கள் தீபாவளி போஸ்டர் தயார். “{heading}” தலைப்பையும் “{offer}” சலுகையையும் சேர்த்து PNG பதிவிறக்கப் படியை முடித்தீர்கள்.', 'आपका दिवाली पोस्टर तैयार है। आपने “{heading}” हेडिंग और “{offer}” ऑफ़र जोड़ा और PNG डाउनलोड का चरण पूरा किया।'],
  doneCrm: ['Customer lead saved! You logged “{heading}” with phone “{offer}” and set a follow-up in the CRM.', 'வாடிக்கையாளர் தகவல் சேமிக்கப்பட்டது! “{heading}” ({offer}) மற்றும் பின்தொடர்தல் தேதி CRM-இல் பதிவு செய்யப்பட்டது.', 'कस्टमर लीड सेव हो गया! आपने “{heading}” (फ़ोन: “{offer}”) और फ़ॉलो-अप CRM में दर्ज कर दिया।'],
  doneVideo: ['Your edited video is exported! You placed the clip, cut it with the Blade tool, and exported in 1080p MP4.', 'உங்கள் வீடியோ ஏற்றுமதி செய்யப்பட்டது! Blade கருவியால் வெட்டி 1080p MP4-இல் சேமித்தீர்கள்.', 'आपका एडिट किया वीडियो एक्सपोर्ट हो गया! आपने Blade टूल से क्लिप काटी और 1080p MP4 में सेव किया।'],
  doneAny: ['Great work! You finished your task step by step on your own screen.', 'அருமை! உங்கள் திரையில் பணியைப் படிப்படியாக வெற்றிகரமாக முடித்தீர்கள்.', 'बहुत बढ़िया! आपने अपनी स्क्रीन पर कदम दर कदम अपना काम पूरा कर लिया।'],
  hint: ['Look for the pulsing green outline, or tap Show me where.', 'பச்சை நிற ஒளிரும் கோட்டைப் பாருங்கள், அல்லது Show me where அழுத்தவும்.', 'चमकते हरे घेरे को देखें, या Show me where दबाएँ।'],
  creativeReady: ['Creative mode is ON! Experiment freely with any tool in any order — ask me anything by voice anytime.', 'கிரியேட்டிவ் பயன்முறை தயார்! எந்தக் கருவியையும் சுதந்திரமாகப் பயன்படுத்துங்கள் — எப்போது வேண்டுமானாலும் கேளுங்கள்.', 'क्रिएटिव मोड चालू है! किसी भी टूल को आज़ादी से आज़माएँ — कभी भी बोलकर पूछें।'],
  stopped: ['Session stopped. Start again when you’re ready.', 'அமர்வு முடிந்தது. தயாரானதும் மீண்டும் தொடங்கவும்.', 'सत्र बंद हो गया। तैयार होने पर फिर शुरू करें।'],
};

export const languages = {
  en: { name: 'English', locale: 'en-IN' },
  ta: { name: 'தமிழ் (Tamil)', locale: 'ta-IN' },
  tanglish: { name: 'Tanglish', locale: 'en-IN' },
  hi: { name: 'हिन्दी (Hindi)', locale: 'hi-IN' },
  hinglish: { name: 'Hinglish', locale: 'en-IN' },
  kn: { name: 'ಕನ್ನಡ (Kannada)', locale: 'kn-IN' },
  ml: { name: 'മലയാളം (Malayalam)', locale: 'ml-IN' },
  te: { name: 'తెలుగు (Telugu)', locale: 'te-IN' },
  mr: { name: 'मराठी (Marathi)', locale: 'mr-IN' },
  bn: { name: 'বাংলা (Bengali)', locale: 'bn-IN' },
  gu: { name: 'ગુજરાતી (Gujarati)', locale: 'gu-IN' },
  pa: { name: 'ਪੰਜਾਬੀ (Punjabi)', locale: 'pa-IN' },
  or: { name: 'ଓଡ଼ିଆ (Odia)', locale: 'or-IN' },
  ur: { name: 'اردو (Urdu)', locale: 'ur-IN' },
};

const regionalCore = {
  tanglish: {
    ready: 'Ready-aa? Enna software-naalum pesunga, step by step guide panren!',
    goal: 'Enna create pannanum-nu sollunga — illa Creative mode-la free-aa try pannunga, naan side-la help panren.',
    creativeReady: 'Creative mode ON! Ungalukku pudicha maari edha venumnaalum click panni try pannunga, doubt-na kekkunga.',
    hint: 'Green outline irukura button-a paarunga, illa Show me where click pannunga.',
    stopped: 'Session stop aayiduchu. Ready aana apram thirumba start pannunga.',
  },
  hinglish: {
    ready: 'Ready ho? Koi bhi software ho, bolo — main step by step guide karunga!',
    goal: 'Aap kya banana chahte ho? Bolo ya Creative mode me free style try karo, main saath hoon.',
    creativeReady: 'Creative mode ON! Apne hisaab se koi bhi tool try karo, koi bhi sawaal ho toh seedha poocho.',
    hint: 'Green glowing button dekho, ya Show me where dabao.',
    stopped: 'Session ruk gaya. Jab ready ho phir shuru karo.',
  },
  kn: {
    ready: 'ಹಂತ ಹಂತವಾಗಿ ಕಲಿಯಲು ಸಿದ್ಧರೇ? ಯಾವುದೇ ಸಾಫ್ಟ್‌ವೇರ್ ಬಗ್ಗೆ ಕೇಳಿ.',
    goal: 'ಈ ಸಾಫ್ಟ್‌ವೇರ್‌ನಲ್ಲಿ ಏನು ಮಾಡಬೇಕು? ಹೇಳಿ ಅಥವಾ ಕೆಳಗೆ ಆಯ್ಕೆ ಮಾಡಿ.',
    creativeReady: 'ಕ್ರಿಯೇಟಿವ್ ಮೋಡ್ ಆನ್! ನಿಮಗೆ ಇಷ್ಟವಾದಂತೆ ಪ್ರಯತ್ನಿಸಿ, ಸಹಾಯ ಬೇಕಾದರೆ ಕೇಳಿ.',
    hint: 'ಹಸಿರು ಬಣ್ಣದ ಗುರುತು ಇರುವ ಬಟನ್ ನೋಡಿ.',
    stopped: 'ಸೆಷನ್ ನಿಲ್ಲಿಸಲಾಗಿದೆ. ಸಿದ್ಧವಾದಾಗ ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ.',
  },
  ml: {
    ready: 'ഘട്ടം ഘട്ടമായി പഠിക്കാൻ തയ്യാറാണോ? ഏത് സോഫ്റ്റ്‌വെയറും ചോദിക്കാം.',
    goal: 'ഈ സോഫ്റ്റ്‌വെയറിൽ എന്താണ് ചെയ്യേണ്ടത്? പറയൂ അല്ലെങ്കിൽ താഴെ തിരഞ്ഞെടുക്കൂ.',
    creativeReady: 'ക്രിയേറ്റീവ് മോഡ് ഓൺ! നിങ്ങൾക്ക് ഇഷ്ടമുള്ളതുപോലെ പരീക്ഷിക്കൂ, സംശയമുണ്ടെങ്കിൽ ചോദിക്കൂ.',
    hint: 'പച്ച വരയുള്ള ബട്ടൺ നോക്കൂ.',
    stopped: 'സെഷൻ നിർത്തി. തയ്യാറാകുമ്പോൾ വീണ്ടും തുടങ്ങാം.',
  },
  te: {
    ready: 'అడుగు అడుగునా నేర్చుకోవడానికి సిద్ధమా? ఏ సాఫ్ట్‌వేర్ అయినా అడగండి.',
    goal: 'ఈ సాఫ్ట్‌వేర్‌లో ఏం చేయాలనుకుంటున్నారు? చెప్పండి లేదా కింద ఎంచుకోండి.',
    creativeReady: 'క్రియేటివ్ మోడ్ ఆన్! మీకు నచ్చినట్లు ప్రయత్నించండి, సందేహం ఉంటే అడగండి.',
    hint: 'ఆకుపచ్చ అంచు ఉన్న బటన్‌ను చూడండి.',
    stopped: 'సెషన్ ఆగిపోయింది. సిద్ధమైనప్పుడు మళ్లీ ప్రారంభించండి.',
  },
  mr: {
    ready: 'टप्प्याटप्प्याने शिकायला तयार आहात? कोणतेही सॉफ्टवेअर विचारा.',
    creativeReady: 'क्रिएटिव्ह मोड सुरू! तुम्हाला हवे तसे तयार करा, शंका असल्यास विचारा.',
  },
  bn: {
    ready: 'ধাপে ধাপে শিখতে প্রস্তুত? যেকোনো সফটওয়্যার নিয়ে জিজ্ঞাসা করুন।',
    creativeReady: 'ক্রিয়েটিভ মোড চালু! নিজের মতো করে তৈরি করুন, সাহায্য লাগলে বলুন।',
  },
  gu: {
    ready: 'પગલે પગલે શીખવા તૈયાર છો? કોઈ પણ સોફ્ટવેર વિશે પૂછો.',
    creativeReady: 'ક્રિએટિવ મોડ ચાલુ છે! તમારી રીતે બનાવો, મદદ જોઈએ તો પૂછો.',
  },
  pa: {
    ready: 'ਕਦਮ-ਦਰ-ਕਦਮ ਸਿੱਖਣ ਲਈ ਤਿਆਰ ਹੋ? ਕੋਈ ਵੀ ਸਾਫ਼ਟਵੇਅਰ ਪੁੱਛੋ।',
    creativeReady: 'ਕ੍ਰਿਏਟਿਵ ਮੋਡ ਚਾਲੂ ਹੈ! ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਬਣਾਓ, ਮਦਦ ਲਈ ਪੁੱਛੋ।',
  },
  or: {
    ready: 'ଧାପେ ଧାପେ ଶିଖିବାକୁ ପ୍ରସ୍ତୁତ? ଯେକୌଣସି ସଫ୍ଟୱେର୍ ପଚାରନ୍ତୁ।',
    creativeReady: 'କ୍ରିଏଟିଭ୍ ମୋଡ୍ ଚାଲୁ ଅଛି! ନିଜ ଇଚ୍ଛାରେ ଚେଷ୍ଟା କରନ୍ତୁ।',
  },
  ur: {
    ready: 'قدم بہ قدم سیکھنے کے لیے تیار ہیں؟ کوئی بھی سافٹ ویئر پوچھیں۔',
    creativeReady: 'کریئیٹو موڈ آن ہے! اپنی مرضی سے ڈیزائن کریں، مدد چاہیے تو پوچھیں۔',
  },
};

const column = lang => ({ en: 0, ta: 1, hi: 2 }[lang] ?? 0);
const format = (line, args) => line.replace(/\{(\w+)\}/g, (_, key) => args[key] ?? '');
export function phrase(key, lang, args = {}) {
  if (regionalCore[lang]?.[key]) return format(regionalCore[lang][key], args);
  const entry = strings[key];
  if (!entry) return '';
  return format(entry[column(lang)], args);
}
export function detectLanguage(value, previous = 'en') {
  if (/[\u0B80-\u0BFF]/u.test(value)) return 'ta';
  if (/[\u0900-\u097F]/u.test(value)) return 'hi';
  if (/[\u0C80-\u0CFF]/u.test(value)) return 'kn';
  if (/[\u0D00-\u0D7F]/u.test(value)) return 'ml';
  if (/[\u0C00-\u0C7F]/u.test(value)) return 'te';
  if (/[\u0980-\u09FF]/u.test(value)) return 'bn';
  if (/[\u0A80-\u0AFF]/u.test(value)) return 'gu';
  if (/[\u0A00-\u0A7F]/u.test(value)) return 'pa';
  if (/[\u0B00-\u0B7F]/u.test(value)) return 'or';
  if (/[\u0600-\u06FF]/u.test(value)) return 'ur';
  if (/\b(pannanum|venum|maathu|intha|kadai|sari|aamam|aama|illai|illa|vendam|enna|epdi|podu)\b/i.test(value)) return 'ta';
  if (/\b(banana|banani|banao|chahiye|dukaan|dukan|bada|rang|haan|nahi|nahin|theek|karna|karo|kaise|badlo|likho)\b/i.test(value)) return 'hi';
  return previous;
}
export function newSession(workflow = 'canva') {
  return { workflow: workflows[workflow] ? workflow : 'canva', phase: 'goal', index: 0, heading: '', offer: '', draft: '', goalText: '' };
}
const normalized = s => String(s ?? '').normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase();
export const copyKey = s => {
  const stepId = getSteps(s)[s.index]?.[0];
  return (stepId === 'headingText' || stepId === 'leadName') ? 'heading' : 'offer';
};
export function instruction(s, lang) {
  const activeSteps = getSteps(s);
  const stepId = activeSteps[s.index]?.[0];
  if (s.phase === 'ask') {
    if (stepId === 'leadName') return phrase('askLeadName', lang);
    if (stepId === 'leadPhone') return phrase('askLeadPhone', lang);
    return phrase(copyKey(s) === 'heading' ? 'askHeading' : 'askOffer', lang);
  }
  if (s.phase === 'confirm') return phrase('confirm', lang, { copy: s.draft });
  if (s.phase === 'done') {
    const doneKey = s.workflow === 'crm' ? 'doneCrm' : s.workflow === 'video' ? 'doneVideo' : s.workflow === 'any' ? 'doneAny' : 'done';
    return phrase(doneKey, lang, s);
  }
  if (s.phase !== 'work') return phrase(s.phase, lang, s);
  return format(activeSteps[s.index][2 + column(lang)], { copy: s[copyKey(s)] });
}
export function parseCommand(input) {
  const v = String(input || '').trim();
  if (!v) return null;
  if (/^(repeat|say again|again|once more|மீண்டும்|திரும்பச் சொல்லு|திரும்ப|फिर से|दोहराएं|dobara)[.!।? ]*$/iu.test(v)) return { type: 'repeat' };
  if (/^(show me|show me where|show where|where|where is it|hint|help|i can'?t see|not visible|stuck|எங்கே|காட்டு|எங்கே எனக் காட்டு|தெரியவில்லை|कहाँ|कहाँ क्लिक करें|दिखाओ|नहीं दिख रहा)[.!।? ]*$/iu.test(v)) return { type: 'hint' };
  if (/^(stop session|stop solly|exit session|quit|அமர்வை நிறுத்து|நிறுத்து|सत्र बंद|बंद करो)[.!।? ]*$/iu.test(v)) return { type: 'stop' };
  if (/^(switch to tamil|speak tamil|tamil|தமிழ்|தமிழில் பேசு)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'ta' };
  if (/^(switch to tanglish|speak tanglish|tanglish)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'tanglish' };
  if (/^(switch to hindi|speak hindi|hindi|हिन्दी|हिंदी|हिंदी में बोलो)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'hi' };
  if (/^(switch to hinglish|speak hinglish|hinglish)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'hinglish' };
  if (/^(switch to kannada|speak kannada|kannada|ಕನ್ನಡ)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'kn' };
  if (/^(switch to malayalam|speak malayalam|malayalam|മലയാളം)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'ml' };
  if (/^(switch to telugu|speak telugu|telugu|తెలుగు)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'te' };
  if (/^(switch to marathi|speak marathi|marathi|मराठी)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'mr' };
  if (/^(switch to bengali|speak bengali|bengali|বাংলা)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'bn' };
  if (/^(switch to gujarati|speak gujarati|gujarati|ગુજરાતી)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'gu' };
  if (/^(switch to punjabi|speak punjabi|punjabi|ਪੰਜਾਬੀ)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'pa' };
  if (/^(switch to odia|speak odia|odia|ଓଡ଼ିଆ)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'or' };
  if (/^(switch to urdu|speak urdu|urdu|اردو)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'ur' };
  if (/^(switch to english|speak english|english)[.!।? ]*$/iu.test(v)) return { type: 'lang', lang: 'en' };
  return null;
}
export function acceptReply(s, input) {
  const value = String(input).trim();
  if (!value) return false;
  const wf = workflows[s.workflow] || workflows.canva;
  if (s.phase === 'goal') {
    if (!wf.goalPattern.test(value)) return 'scope';
    s.goalText = value;
    s.phase = 'work';
  } else if (s.phase === 'ask') {
    s.draft = value; s.phase = 'confirm';
  } else if (s.phase === 'confirm') {
    if (/^(yes|yeah|yep|yup|sure|correct|right|ok|okay|sari|aama|aamam|ama|haan|ha|han|sahi|theek|theek hai|thik hai|சரி|ஆம்|ஆமாம்|ஆமா|हां|हाँ|सही|ठीक है)[.!। ]*$/iu.test(value)) {
      s[copyKey(s)] = s.draft; s.phase = 'work';
    } else if (/^(no|nope|change|wrong|edit|illa|illai|vendam|nahi|nahin|galat|badlo|இல்லை|இல்ல|வேண்டாம்|नहीं|नही|गलत)[.!। ]*$/iu.test(value)) {
      s.draft = ''; s.phase = 'ask';
    } else return 'confirmHelp';
  } else return false;
  return true;
}
export function observe(s, action, value) {
  if (s.phase !== 'work') return false;
  if (action === 'popup') return 'popup';
  const wf = workflows[s.workflow] || workflows.canva;
  const activeSteps = wf.steps;
  const expected = activeSteps[s.index][0];
  if (action !== expected) {
    if (action === 'elements' && expected === 'text') return 'wrong';
    if (action === 'reports' && expected === 'customers') return 'wrongReports';
    if (action === 'emailBox' && expected === 'leadPhone') return 'wrongEmail';
    if (action === 'selectTool' && expected === 'blade') return 'wrongSelect';
    // The Text panel is a prerequisite for reopening or adding a box in Canva.
    if (action === 'text' && ['offer', 'heading', 'offerText', 'headingText'].includes(expected)) return false;
    if ((action === 'heading' && expected === 'headingText') || (action === 'offer' && expected === 'offerText')) return false;
    return 'tryAgain';
  }
  if (wf.askSteps.includes(action) && normalized(s[copyKey(s)]) !== normalized(value)) return 'mismatch';
  s.index++;
  if (s.index === activeSteps.length) s.phase = 'done';
  else if (wf.askSteps.includes(activeSteps[s.index][0])) s.phase = 'ask';
  return true;
}

const controlHelp = {
  text: ['Text lets you add headings and offer lines to your poster.','Text மூலம் தலைப்பு மற்றும் சலுகை வரிகளைச் சேர்க்கலாம்.','Text से आप पोस्टर में हेडिंग और ऑफ़र लिख सकते हैं।'],
  elements: ['Elements has shapes, stickers, and icons you can decorate with later.','Elements-இல் வடிவங்கள் மற்றும் ஸ்டிக்கர்கள் உள்ளன.','Elements में शेप्स, स्टिकर और आइकन होते हैं।'],
  pro: ['Pro is for paid templates — you don’t need it, everything here is free.','Pro என்பது கட்டண வசதி — இதற்கு கட்டணம் தேவையில்லை.','Pro पेड टेम्पलेट्स के लिए है — यहाँ सब मुफ़्त में बनेगा।'],
  heading: ['Add a heading creates the big title text on your poster.','Add a heading போஸ்டரில் பெரிய தலைப்பை உருவாக்கும்.','Add a heading से पोस्टर पर बड़ा शीर्षक बनता है।'],
  offer: ['Add offer text creates a second box for your discount or shop details.','Add offer text சலுகை விவரங்களுக்கு இரண்டாவது பெட்டியைச் சேர்க்கும்.','Add offer text से छूट या दुकान की जानकारी के लिए दूसरा बॉक्स बनता है।'],
  size: ['Font size makes your text bigger so customers can read it easily.','Font size எழுத்தைப் பெரிதாக்கும்.','Font size से टेक्स्ट बड़ा और साफ़ दिखता है।'],
  palette: ['Text colour changes your heading colour for stronger contrast.','Text colour தலைப்பின் நிறத்தை மாற்றும்.','Text colour से हेडिंग का रंग बदलता है।'],
  color: ['Text colour changes your heading colour for stronger contrast.','Text colour தலைப்பின் நிறத்தை மாற்றும்.','Text colour से हेडिंग का रंग बदलता है।'],
  align: ['Centre align lines your heading and offer neatly down the middle.','Centre align உரையை நடுவில் அழகாகச் சீரமைக்கும்.','Centre align टेक्स्ट को बीच में सफ़ाई से जमाता है।'],
  share: ['Share is where you download or send your finished poster.','Share மூலம் முடித்த போஸ்டரைப் பதிவிறக்கலாம்.','Share से आप तैयार पोस्टर डाउनलोड या शेयर करते हैं।'],
  download: ['Download opens the file-type options so you can save to your device.','Download கோப்பு வகை விருப்பங்களைத் திறக்கும்.','Download से फ़ाइल सेव करने के विकल्प खुलते हैं।'],
  png: ['PNG keeps text crisp and clear for Instagram and WhatsApp.','PNG உரையை Instagram மற்றும் WhatsApp-க்கு தெளிவாக வைத்திருக்கும்.','PNG से टेक्स्ट Instagram और WhatsApp पर बिल्कुल साफ़ दिखता है।'],
  export: ['Download PNG saves your finished poster directly to your computer.','Download PNG போஸ்டரை உங்கள் கணினியில் சேமிக்கும்.','Download PNG आपका पोस्टर कंप्यूटर में सेव कर देगा।'],
  customers: ['Customers lists all your leads and clients in one place.','Customers உங்கள் வாடிக்கையாளர்களின் பட்டியலைக் காட்டும்.','Customers में आपके सभी ग्राहक और लीड दिखते हैं।'],
  reports: ['Reports shows sales charts — use Customers when adding a new lead.','Reports விற்பனை அறிக்கைகளைக் காட்டும் — புதிய வாடிக்கையாளருக்கு Customers திறக்கவும்.','Reports में सेल्स चार्ट होते हैं — नया लीड जोड़ने के लिए Customers खोलें।'],
  newLead: ['New Lead opens the form to log a new customer and follow-up.','New Lead புதிய வாடிக்கையாளரைப் பதிவு செய்யும் படிவத்தைத் திறக்கும்.','New Lead से नया कस्टमर दर्ज करने का फ़ॉर्म खुलता है।'],
  leadName: ['Customer Name stores who you spoke with so your team remembers.','Customer Name வாடிக்கையாளரின் பெயரைச் சேமிக்கும்.','Customer Name में ग्राहक का नाम सेव होता है।'],
  emailBox: ['Email is optional — keep phone numbers in the Phone Number box below.','Email விருப்பமானது — தொலைபேசி எண்ணை கீழே உள்ள Phone பெட்டியில் உள்ளிடவும்.','Email वैकल्पिक है — फ़ोन नंबर नीचे Phone Number बॉक्स में डालें।'],
  leadPhone: ['Phone Number is where you save the customer’s mobile number.','Phone Number பெட்டியில் வாடிக்கையாளரின் கைபேசி எண்ணை உள்ளிடவும்.','Phone Number बॉक्स में ग्राहक का मोबाइल नंबर डालें।'],
  followup: ['Follow-up Date sets a reminder so you never forget to call back.','Follow-up Date மீண்டும் அழைக்க நினைவூட்டலை அமைக்கும்.','Follow-up Date से रिमाइंडर सेट होता है ताकि कॉल न छूटे।'],
  saveLead: ['Save Lead stores this customer permanently in your CRM pipeline.','Save Lead இந்த வாடிக்கையாளரை CRM-இல் சேமிக்கும்.','Save Lead इस ग्राहक को आपके CRM में सेव कर देता है।'],
  media: ['Media Pool holds all your imported video clips and audio files.','Media Pool-இல் உங்கள் வீடியோ கிளிப்புகள் இருக்கும்.','Media Pool में आपके सभी वीडियो क्लिप रहते हैं।'],
  importClip: ['Add to Timeline places the clip onto track V1 so you can cut it.','Add to Timeline கிளிப்பை டைம்லைனில் சேர்க்கும்.','Add to Timeline से क्लिप टाइमलाइन पर आ जाती है।'],
  selectTool: ['Selection moves or drags clips — use the Blade tool when you want to cut.','Selection கிளிப்பை நகர்த்தும் — வெட்ட Blade tool பயன்படுத்தவும்.','Selection टूल क्लिप खिसकाने के लिए है — काटने के लिए Blade tool चुनें।'],
  blade: ['Blade tool splits a video clip right where you click on the timeline.','Blade tool டைம்லைனில் கிளிப்பை இரு பகுதிகளாக வெட்டும்.','Blade tool टाइमलाइन पर जहाँ क्लिक करें वहाँ क्लिप को काट देता है।'],
  cutClip: ['Clicking the clip with the Blade tool splits it cleanly into two parts.','Blade கருவியால் கிளிப்பைக் கிளிக் செய்தால் அது இரண்டாகப் பிரியும்.','Blade टूल से क्लिप पर क्लिक करने पर वह दो हिस्सों में कट जाती है।'],
  quality: ['1080p MP4 gives sharp Full HD video that works on Instagram, YouTube, and WhatsApp.','1080p MP4 Instagram, YouTube மற்றும் WhatsApp-க்கு தெளிவான வீடியோ தரும்.','1080p MP4 से साफ़ Full HD वीडियो बनता है जो Instagram और YouTube पर चलता है।'],
  exportVideo: ['Export Video renders your edited timeline into a final video file.','Export Video உங்கள் திருத்திய வீடியோவை இறுதிக் கோப்பாக உருவாக்கும்.','Export Video आपकी एडिट की हुई क्लिप को फ़ाइनल वीडियो में सेव करता है।'],
};

const rightControlLine = [
  'Yes, that’s the one! Go ahead and click it.',
  'ஆமாம், அதுதான் சரியான பொத்தான்! கிளிக் செய்யுங்கள்.',
  'हाँ, यही सही कंट्रोल है! इस पर क्लिक करें।',
];

export function explainHover(controlId, session, lang) {
  if (!controlId) return '';
  const col = column(lang);
  const expected = session?.phase === 'work' ? getSteps(session)[session.index]?.[0] : '';
  if (expected && (controlId === expected || (controlId === 'palette' && expected === 'color'))) {
    return rightControlLine[col];
  }
  const info = controlHelp[controlId];
  if (!info) return '';
  return info[col];
}

export function reactToClick(action, session, lang) {
  const col = column(lang);
  const info = controlHelp[action];
  const stepText = instruction(session, lang);
  if (!info) return phrase('tryAgain', lang) + ' ' + stepText;
  const bridge = [
    ' Good to know — right now, ',
    ' நல்லது — இப்போது முதலில், ',
    ' बढ़िया — अभी पहले, ',
  ][col];
  return info[col] + bridge + stepText;
}

const expertQA = [
  {
    match: /png|jpg|jpeg|format|file type|கோப்பு|फ़ॉर्मेट/iu,
    reply: [
      'PNG keeps text and edges razor-sharp without blurry compression, which is why it looks much cleaner than JPG on Instagram and WhatsApp.',
      'PNG வடிவம் எழுத்துகளை மங்காமல் தெளிவாக வைத்திருக்கும்; அதனால் Instagram மற்றும் WhatsApp-க்கு JPG விட PNG சிறந்தது.',
      'PNG में टेक्स्ट और किनारे बिल्कुल साफ़ रहते हैं, इसलिए Instagram और WhatsApp के लिए यह JPG से बेहतर होता है।',
    ],
  },
  {
    match: /undo|mistake|back|ctrl.?z|தவறு|பின்செல்|गलती|अंडू/iu,
    reply: [
      'No worries at all! In almost every software — Canva, Premiere, DaVinci, or Excel — pressing Ctrl+Z (or Cmd+Z on Mac) instantly undoes your last step.',
      'கவலை வேண்டாம்! Canva, DaVinci, Excel என எந்த மென்பொருளிலும் Ctrl+Z அழுத்தினால் கடைசி மாற்றம் உடனே திரும்பும்.',
      'घबराएँ नहीं! Canva, DaVinci, Premiere या Excel में Ctrl+Z दबाते ही आखिरी कदम तुरंत वापस आ जाता है।',
    ],
  },
  {
    match: /element|shape|sticker|icon|photo|image|படம்|ஸ்டிக்கர்|फ़ोटो|स्टिकर/iu,
    reply: [
      'Elements is where you find shapes, icons, and festival stickers. Finish your heading and offer text first so your layout stays clean, then you can decorate with Elements.',
      'Elements-இல் வடிவங்கள், ஸ்டிக்கர்கள் மற்றும் படங்கள் உள்ளன. முதலில் தலைப்பும் சலுகையும் அமைத்துவிட்டு பின்னர் அலங்கரிக்கலாம்.',
      'Elements में शेप्स, स्टिकर और आइकन मिलते हैं। पहले हेडिंग और ऑफ़र लिख लें, फिर सजावट के लिए Elements इस्तेमाल करें।',
    ],
  },
  {
    match: /pro|paid|price|free|money|crown|கட்டணம்|இலவசம்|पैसा|मुफ़्त/iu,
    reply: [
      'Anything with a crown icon is a paid Pro feature. You can safely close Pro pop-ups — everything we are doing works 100% on the free version.',
      'கிரீடம் சின்னம் உள்ளவை கட்டண Pro வசதிகள். பாப்-அப்பை மூடிவிடலாம் — நாம் செய்வது முழுவதும் இலவசமாகவே முடியும்.',
      'क्राउन आइकन वाले फ़ीचर पेड होते हैं। आप Pro पॉप-अप बंद कर दें — यह पूरा काम मुफ़्त वर्ज़न में हो जाएगा।',
    ],
  },
  {
    match: /font|size|colour|color|align|design|look good|நிறம்|அளவு|रंग|साइज़/iu,
    reply: [
      'A quick design rule: make the main heading big (72+), use a bright contrasting colour like Marigold or Ivory on a dark background, and centre-align so it reads clearly on phones.',
      'எளிய வடிவமைப்பு விதி: தலைப்பைப் பெரிதாக (72+) வைத்து, அடர் பின்னணியில் பிரகாசமான நிறத்தைத் தேர்ந்தெடுத்து நடுவில் சீரமைத்தால் மொபைலில் தெளிவாகத் தெரியும்.',
      'आसान डिज़ाइन टिप: हेडिंग बड़ी (72+) रखें, गहरे बैकग्राउंड पर चमकदार रंग चुनें और बीच में अलाइन करें ताकि फ़ोन पर साफ़ दिखे।',
    ],
  },
  {
    match: /blade|razor|selection|cut|trim|split|timeline|reel|1080|வெட்டு|பிளேடு|ब्लेड|काट|टाइमलाइन/iu,
    reply: [
      'The Selection tool (shortcut V) moves clips around, while the Blade/Razor tool (B in DaVinci, C in Premiere) cuts a clip wherever you click. Export in 1080p MP4 for crisp Reels and YouTube uploads.',
      'Selection கருவி கிளிப்பை நகர்த்தும்; Blade கருவி கிளிப்பை வெட்டும். YouTube மற்றும் Reels-க்கு 1080p MP4 சிறந்தது.',
      'Selection टूल क्लिप खिसकाने के लिए है, और Blade टूल क्लिप काटने के लिए। Reels और YouTube के लिए 1080p MP4 सबसे अच्छा है।',
    ],
  },
  {
    match: /crm|lead|follow.?up|report|email|phone|salesforce|zoho|லீட்|வாடிக்கையாளர்|फ़ॉलो|लीड/iu,
    reply: [
      'In a CRM like Salesforce or Zoho, logging every customer under Customers with a Phone Number and Follow-up date ensures no enquiry is forgotten. Email is optional — never put a phone number in the Email box.',
      'Salesforce அல்லது Zoho CRM-இல் வாடிக்கையாளரின் பெயர், தொலைபேசி எண் மற்றும் பின்தொடர்தல் தேதியைச் சேமித்தால் எந்த வாய்ப்பும் தவறாது.',
      'Salesforce या Zoho CRM में हर ग्राहक का नाम, फ़ोन नंबर और Follow-up तारीख सेव करने से कोई भी लीड छूटती नहीं है।',
    ],
  },
  {
    match: /shortcut|fast|quick|keyboard|ஷார்ட்கட்|शॉर्टकट/iu,
    reply: [
      'Handy shortcuts: Ctrl+Z to undo anywhere, Alt+V to speak to Solly anytime, B or C for the Blade tool in video editors, and T to add text in Canva.',
      'பயனுள்ள குறுக்குவழிகள்: எங்கும் Ctrl+Z (Undo), Solly-யிடம் பேச Alt+V, வீடியோ எடிட்டரில் Blade-க்கு B அல்லது C.',
      'काम के शॉर्टकट: कहीं भी Undo के लिए Ctrl+Z, Solly से बोलने के लिए Alt+V, और वीडियो एडिटर में Blade के लिए B या C।',
    ],
  },
  {
    match: /excel|sheet|pivot|tally|gst|invoice|photoshop|figma|premiere|davinci|how do i|what is|why|எப்படி|என்ன|ஏன்|कैसे|क्या|क्यों/iu,
    reply: [
      'Great question! I can coach you through any software screen live — switch to “Any Software · Live”, share that app’s tab or window, and I’ll highlight each button one step at a time.',
      'நல்ல கேள்வி! எந்த மென்பொருளிலும் என்னால் நேரடியாக வழிகாட்ட முடியும் — “Any Software · Live” சென்று அந்தத் திரையைப் பகிருங்கள், ஒவ்வொரு பொத்தானையும் காட்டுவேன்.',
      'अच्छा सवाल है! मैं किसी भी सॉफ़्टवेयर पर लाइव गाइड कर सकता हूँ — “Any Software · Live” चुनें और उस ऐप की स्क्रीन शेयर करें, मैं हर बटन हाइलाइट करके बताऊँगा।',
    ],
  },
];

export function creativeReaction(action, value, lang) {
  const reactions = {
    headingText: `Nice heading — “${value || 'updated'}” looks bold on the poster! Try changing font size, colour, or adding a festive badge whenever you like.`,
    offerText: `Great offer line! Centre-aligning or contrasting the colour will make it pop even more.`,
    size: `Font size ${value || ''} looks clean. Bigger headings grab attention instantly.`,
    color: `Lovely colour choice! High contrast against the dark background makes it easy to read.`,
    align: `Alignment updated — that balances the layout nicely.`,
    badge: `Nice creative touch! Decorative elements bring the poster to life.`,
    export: `Your custom poster PNG is downloaded! Feel free to keep tweaking or start a new design.`,
    saveLead: `Lead saved in your CRM! You can add more leads or explore Reports anytime.`,
    cutClip: `Clean cut on the timeline! Now you can pick 1080p MP4 and export whenever you're ready.`,
    exportVideo: `Your edited 1080p video is exported!`,
  };
  const tanglish = {
    headingText: `Super heading! “${value || ''}” semma bold-aa irukku. Colour, size, badge edha venumnaalum try pannunga.`,
    color: `Mass colour choice! Dark background-la nalla pop aagudhu.`,
    export: `Ungaloda custom PNG download aayiduchu! Super work!`,
  };
  if (lang === 'tanglish' && tanglish[action]) return tanglish[action];
  return reactions[action] || '';
}

const convoQA = [
  {
    match: /^(hi|hello|hey|vanakkam|namaste|வணக்கம்|नमस्ते)\b/iu,
    reply: [
      'Hey! I’m Solly, your software coach. Tell me what you want to build or ask anything about the tools on screen.',
      'வணக்கம்! நான் Solly. திரையில் உள்ள கருவிகளைப் பற்றி எதை வேண்டுமானாலும் கேளுங்கள், சேர்ந்து செய்வோம்.',
      'नमस्ते! मैं Solly हूँ। स्क्रीन पर किसी भी टूल के बारे में कुछ भी पूछिए, हम साथ मिलकर करेंगे।',
    ],
  },
  {
    match: /\b(wait|hold on|one sec|one minute|pause|irunga|ruko|நில்லுங்கள்|रुको)\b/iu,
    reply: [
      'No rush at all! Take your time — I’ll wait right here until you’re ready.',
      'அவசரமில்லை! நிதானமாகச் செய்யுங்கள் — நீங்கள் தயாராகும் வரை காத்திருக்கிறேன்.',
      'कोई जल्दी नहीं! आराम से कीजिए — मैं यहीं इंतज़ार कर रहा हूँ।',
    ],
  },
  {
    match: /\b(thank|thanks|thx|awesome|nice|cool|super|nandri|shukriya|dhanyavaad|நன்றி|धन्यवाद)\b/iu,
    reply: [
      'You’re doing great! Anytime you have a doubt or want to try something new, just ask.',
      'அருமையாகச் செய்கிறீர்கள்! எந்த சந்தேகம் இருந்தாலும் உடனே கேளுங்கள்.',
      'आप बहुत बढ़िया कर रहे हैं! कोई भी सवाल हो तो बेझिझक पूछिए।',
    ],
  },
  {
    match: /\b(creative|my own|free|skip|different|change style|custom)\b/iu,
    reply: [
      'Love that! Turn on “✦ Creative Freeform” at the top so every tool is unlocked — you can mix colours, badges, and text in any order you want.',
      'சூப்பர்! மேலே உள்ள “✦ Creative Freeform” பொத்தானை இயக்கினால் எல்லா கருவிகளும் திறந்துவிடும், உங்கள் விருப்பப்படி வடிவமைக்கலாம்.',
      'बढ़िया! ऊपर “✦ Creative Freeform” ऑन कर लें — सारे टूल खुल जाएँगे और आप अपनी मर्ज़ी से क्रिएटिव डिज़ाइन बना सकते हैं।',
    ],
  },
];

export function answerQuestion(question, session, lang, creativeMode = false) {
  const text = String(question || '').trim();
  if (!text) return null;
  const col = column(lang);
  for (const item of convoQA) {
    if (item.match.test(text)) {
      return { matched: true, text: item.reply[col] };
    }
  }
  const pb = retrievePlaybook(text, session?.workflow);
  if (pb) {
    return { matched: true, text: pb.answer, app: pb.app };
  }
  for (const item of expertQA) {
    if (item.match.test(text)) {
      return { matched: true, text: item.reply[col] };
    }
  }
  const snippet = text.length > 52 ? text.slice(0, 49) + '…' : text;
  const fallback = [
    `I hear you on “${snippet}”. Paste a Gemini (AIza…) or OpenAI (sk-…) key in AI Brain below for full live LLM conversation on any topic — or hover any button on screen and I’ll explain it!`,
    `“${snippet}” பற்றி கேட்டீர்கள். எந்தக் கேள்விக்கும் நேரடி AI பதில் பெற கீழே உள்ள AI Brain-இல் Gemini அல்லது OpenAI key சேர்க்கவும்; அல்லது திரையில் எந்தப் பொத்தானின் மேலும் சுட்டியை வைத்தால் விளக்குவேன்!`,
    `आपने “${snippet}” के बारे में पूछा। किसी भी विषय पर लाइव LLM जवाब के लिए नीचे AI Brain में Gemini या OpenAI key जोड़ें — या किसी भी बटन पर माउस ले जाएँ, मैं बताऊँगा!`,
  ][col];
  return { matched: false, text: creativeMode ? fallback : fallback };
}
