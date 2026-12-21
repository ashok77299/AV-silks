// Shared with the emulator rules. Never use the star rating to decide visibility.
const digits="[0-9౦-౯०-९೦-೯௦-௯]";
export const pattern=[
 "@|https?[:]|www[.]|[a-z0-9-]+[.](com|net|org|in|io|co|me|biz|xyz|shop|online|link|site|info|app|ly|ru|uk|example)([^a-z]|$)",
 digits+"([ ().+-]*"+digits+"){8}",
 "free money|click here|earn cash|buy now|whatsapp|telegram|spam spam|([!]|[?]){7}",
 "(^|[^a-z])(fuck(ing)?|shit|bastard|asshole|bitch)([^a-z]|$)|లంజ|కొడకా|चूतिया|भोसड़ी|புண்டை|தேவடியா|ಸೂಳೆ"
].join("|");
const check=new RegExp(pattern,"s");
export function publication(body){return check.test(body.toLowerCase())?"pending":"approved"}
export function transition(row,status){
 return {status,history:[...(row.history||[]),row.status]};
}
const strings={
 en:"Submit review|Published|Report|Reported|Hide|Restore|History|Resolve report|Hidden|Reports|Under review|Rejected",
 te:"సమీక్ష పంపండి|ప్రచురించబడింది|రిపోర్ట్ చేయండి|రిపోర్ట్ పంపారు|దాచండి|తిరిగి చూపండి|చరిత్ర|రిపోర్ట్ ముగించండి|దాచినవి|రిపోర్టులు|పరిశీలనలో ఉంది|తిరస్కరించారు",
 hi:"समीक्षा भेजें|प्रकाशित|रिपोर्ट करें|रिपोर्ट भेजी गई|छिपाएँ|फिर दिखाएँ|इतिहास|रिपोर्ट बंद करें|छिपी हुई|रिपोर्टें|जाँच जारी है|अस्वीकृत",
 ta:"விமர்சனத்தை அனுப்பு|வெளியிடப்பட்டது|புகார் செய்|புகார் அனுப்பப்பட்டது|மறை|மீண்டும் காட்டு|வரலாறு|புகாரை முடி|மறைக்கப்பட்டது|புகார்கள்|பரிசீலனையில் உள்ளது|நிராகரிக்கப்பட்டது",
 kn:"ವಿಮರ್ಶೆ ಕಳುಹಿಸಿ|ಪ್ರಕಟಿಸಲಾಗಿದೆ|ವರದಿ ಮಾಡಿ|ವರದಿ ಕಳುಹಿಸಲಾಗಿದೆ|ಮರೆಮಾಡಿ|ಮತ್ತೆ ತೋರಿಸಿ|ಇತಿಹಾಸ|ವರದಿ ಮುಚ್ಚಿ|ಮರೆಮಾಡಲಾಗಿದೆ|ವರದಿಗಳು|ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ|ತಿರಸ್ಕರಿಸಲಾಗಿದೆ"
};
export function labels(locale){
 const k=String(locale).toLowerCase().split(/[-_]/)[0];
 return (Object.hasOwn(strings,k)?strings[k]:strings.en).split("|");
}
