export const keys=["name","mobile","street","landmark","city","district","state","pin","mandal"];
export const limits=[80,10,160,100,80,80,80,6,80];
export function clean(data={}){
 return Object.fromEntries(keys.map(k=>[k,typeof data[k]==="string"?data[k].trim():""]));
}
export function requiredField(k) {
  return k !== "landmark" && k !== "mandal";
}

export function invalidName(name) {
  return typeof name !== "string" || !name.trim() ||
    name.trim().length > limits[0] || /[\r\n]/.test(name);
}

export function invalid(data) {
  const d = clean(data);
  return keys.find((k,i) => d[k].length > limits[i] || /[\r\n]/.test(d[k]) ||
    (requiredField(k) && !d[k]) ||
    (k === "mobile" && !/^[6-9][0-9]{9}$/.test(d.mobile)) ||
    (k === "pin" && !/^[1-9][0-9]{5}$/.test(d.pin)));
}

export function point(coords) {
  const {latitude, longitude} = coords || {};
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return {latitude: +latitude.toFixed(4), longitude: +longitude.toFixed(4)};
}

export function needsDetails(path) {
  return /^\/(login|profile|cart|wishlist|checkout|settings|orders)(\/|$)/i.test(path);
}
const labels={
 en:"Full name|Mobile (+91, 10 digits)|House number and street|Landmark (optional)|Village or city|District|State|PIN code (6 digits)|Delivery address|Not added|Edit profile|Save|Cancel|Loading…|Could not load details|Retry|Could not save. Try again.|Saved|Check this field|We use your name and phone for contact and your address for delivery. * Required.|Mandal (optional)|Use my current location|Location is optional. Save will store the displayed coordinates with your profile.|Remove location|Location unavailable. Type your address to continue.|Complete your profile|Finding location…",
 te:"పూర్తి పేరు|మొబైల్ (+91, 10 అంకెలు)|ఇంటి నంబర్, వీధి|దగ్గరలోని గుర్తు (ఐచ్ఛికం)|గ్రామం లేదా పట్టణం|జిల్లా|రాష్ట్రం|పిన్ కోడ్ (6 అంకెలు)|డెలివరీ చిరునామా|ఇంకా చేర్చలేదు|ప్రొఫైల్ మార్చండి|సేవ్ చేయండి|రద్దు|లోడ్ అవుతోంది…|వివరాలు తెరవలేకపోయాం|మళ్లీ ప్రయత్నించండి|సేవ్ కాలేదు. మళ్లీ ప్రయత్నించండి.|సేవ్ అయింది|ఈ వివరాన్ని సరిచూడండి|మిమ్మల్ని సంప్రదించడానికి పేరు, ఫోన్ నంబర్, డెలివరీకి చిరునామా ఉపయోగిస్తాం. * తప్పనిసరి.|మండలం (ఐచ్ఛికం)|నా ప్రస్తుత లొకేషన్ తీసుకోండి|లొకేషన్ ఐచ్ఛికం. సేవ్ చేస్తే ఇక్కడ కనిపించే లొకేషన్ మీ ప్రొఫైల్‌లో నిల్వ అవుతుంది.|లొకేషన్ తొలగించండి|లొకేషన్ అందుబాటులో లేదు. చిరునామా టైప్ చేసి కొనసాగండి.|మీ ప్రొఫైల్ పూర్తి చేయండి|లొకేషన్ వెతుకుతున్నాం…",
 hi:"पूरा नाम|मोबाइल (+91, 10 अंक)|मकान और गली|पहचान (वैकल्पिक)|गाँव या शहर|ज़िला|राज्य|पिन कोड (6 अंक)|डिलीवरी का पता|नहीं जोड़ा|प्रोफ़ाइल बदलें|सहेजें|रद्द करें|लोड हो रहा है…|विवरण नहीं मिला|फिर कोशिश करें|सहेज नहीं पाए|सहेजा गया|जाँचें|नाम और फ़ोन संपर्क के लिए और पता डिलीवरी के लिए है। * अनिवार्य|मंडल (वैकल्पिक)|मेरी मौजूदा जगह लें|स्थान वैकल्पिक है। सहेजने पर दिखाए गए निर्देशांक प्रोफ़ाइल में जुड़ेंगे।|स्थान हटाएँ|स्थान नहीं मिला। पता भरकर आगे बढ़ें।|प्रोफ़ाइल पूरी करें|स्थान खोज रहे हैं…",
 ta:"முழுப் பெயர்|கைபேசி (+91, 10 இலக்கங்கள்)|வீட்டு எண் மற்றும் தெரு|அடையாளம் (விருப்பம்)|ஊர் அல்லது நகரம்|மாவட்டம்|மாநிலம்|அஞ்சல் குறியீடு (6 இலக்கங்கள்)|விநியோக முகவரி|சேர்க்கப்படவில்லை|சுயவிவரத்தை மாற்று|சேமி|ரத்து|ஏற்றுகிறது…|விவரம் கிடைக்கவில்லை|மீண்டும் முயலவும்|சேமிக்க முடியவில்லை|சேமிக்கப்பட்டது|சரிபார்க்கவும்|தொடர்புக்கு பெயரும் தொலைபேசியும், விநியோகத்திற்கு முகவரியும் தேவை. * கட்டாயம்|வட்டம் (விருப்பம்)|தற்போதைய இருப்பிடத்தைப் பயன்படுத்து|இருப்பிடம் விருப்பமானது. சேமித்தால் காட்டப்படும் இடம் சுயவிவரத்தில் சேரும்.|இருப்பிடத்தை நீக்கு|இருப்பிடம் கிடைக்கவில்லை. முகவரியை உள்ளிடவும்.|சுயவிவரத்தை நிறைவு செய்யவும்|இருப்பிடத்தைத் தேடுகிறோம்…",
 kn:"ಪೂರ್ಣ ಹೆಸರು|ಮೊಬೈಲ್ (+91, 10 ಅಂಕಿಗಳು)|ಮನೆ ಸಂಖ್ಯೆ ಮತ್ತು ರಸ್ತೆ|ಗುರುತು (ಐಚ್ಛಿಕ)|ಹಳ್ಳಿ ಅಥವಾ ನಗರ|ಜಿಲ್ಲೆ|ರಾಜ್ಯ|ಪಿನ್ ಕೋಡ್ (6 ಅಂಕಿಗಳು)|ವಿತರಣಾ ವಿಳಾಸ|ಸೇರಿಸಿಲ್ಲ|ಪ್ರೊಫೈಲ್ ಬದಲಿಸಿ|ಉಳಿಸಿ|ರದ್ದು|ಲೋಡ್ ಆಗುತ್ತಿದೆ…|ವಿವರ ಸಿಗಲಿಲ್ಲ|ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ|ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ|ಉಳಿಸಲಾಗಿದೆ|ಪರಿಶೀಲಿಸಿ|ಸಂಪರ್ಕಕ್ಕೆ ಹೆಸರು ಮತ್ತು ಫೋನ್, ವಿತರಣೆಗೆ ವಿಳಾಸ ಬಳಸುತ್ತೇವೆ. * ಕಡ್ಡಾಯ|ತಾಲೂಕು (ಐಚ್ಛಿಕ)|ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಿ|ಸ್ಥಳ ಐಚ್ಛಿಕ. ಉಳಿಸಿದಾಗ ತೋರಿಸಿದ ಸ್ಥಳ ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ಗೆ ಸೇರುತ್ತದೆ.|ಸ್ಥಳ ತೆಗೆದುಹಾಕಿ|ಸ್ಥಳ ಸಿಗಲಿಲ್ಲ. ವಿಳಾಸ ನಮೂದಿಸಿ ಮುಂದುವರಿಯಿರಿ.|ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ|ಸ್ಥಳ ಹುಡುಕಲಾಗುತ್ತಿದೆ…"
};
export function copy(locale){
 const k=String(locale).toLowerCase().split(/[-_]/)[0];
 return (Object.hasOwn(labels,k)?labels[k]:labels.en).split("|");
}
