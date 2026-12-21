export const keys=["name","mobile","street","landmark","city","district","state","pin"];
export const limits=[80,10,160,100,80,80,80,6];
export function clean(data={}){
 return Object.fromEntries(keys.map(k=>[k,typeof data[k]==="string"?data[k].trim():""]));
}
export function invalid(data){
 const d=clean(data);
 const address=keys.slice(2).some(k=>d[k]);
 return keys.find((k,i)=>d[k].length>limits[i] || /[\r\n]/.test(d[k]) ||
  (!d[k]&&(i===0||(address&&i>=2&&i!==3))) ||
  (k==="mobile"&&d[k]&&!/^[6-9][0-9]{9}$/.test(d[k])) ||
  (k==="pin"&&address&&!/^[1-9][0-9]{5}$/.test(d[k])));
}
const labels={
 en:"Full name|Mobile (+91, 10 digits)|House number and street|Landmark (optional)|Village or city|District|State|PIN code (6 digits)|Delivery address|Not added|Edit profile|Save|Cancel|Loading…|Could not load details|Retry|Could not save. Try again.|Saved|Check this field|Only your name is required. If adding an address, complete all address fields except the landmark.",
 te:"పూర్తి పేరు|మొబైల్ (+91, 10 అంకెలు)|ఇంటి నంబర్, వీధి|దగ్గరలోని గుర్తు (ఐచ్ఛికం)|గ్రామం లేదా పట్టణం|జిల్లా|రాష్ట్రం|పిన్ కోడ్ (6 అంకెలు)|డెలివరీ చిరునామా|ఇంకా చేర్చలేదు|ప్రొఫైల్ మార్చండి|సేవ్ చేయండి|రద్దు|లోడ్ అవుతోంది…|వివరాలు తెరవలేకపోయాం|మళ్లీ ప్రయత్నించండి|సేవ్ కాలేదు. మళ్లీ ప్రయత్నించండి.|సేవ్ అయింది|ఈ వివరాన్ని సరిచూడండి|పేరు మాత్రమే తప్పనిసరి. చిరునామా ఇస్తే దగ్గరలోని గుర్తు మినహా మిగతా చిరునామా వివరాలు పూర్తి చేయండి.",
 hi:"पूरा नाम|मोबाइल (+91, 10 अंक)|मकान और गली|पहचान (वैकल्पिक)|गाँव या शहर|ज़िला|राज्य|पिन कोड (6 अंक)|डिलीवरी का पता|नहीं जोड़ा|प्रोफ़ाइल बदलें|सहेजें|रद्द करें|लोड हो रहा है…|विवरण नहीं मिला|फिर कोशिश करें|सहेज नहीं पाए|सहेजा गया|जाँचें|नाम ज़रूरी है। पता भरें तो पहचान के अलावा पूरा पता दें।",
 ta:"முழுப் பெயர்|கைபேசி (+91, 10 இலக்கங்கள்)|வீட்டு எண் மற்றும் தெரு|அடையாளம் (விருப்பம்)|ஊர் அல்லது நகரம்|மாவட்டம்|மாநிலம்|அஞ்சல் குறியீடு (6 இலக்கங்கள்)|விநியோக முகவரி|சேர்க்கப்படவில்லை|சுயவிவரத்தை மாற்று|சேமி|ரத்து|ஏற்றுகிறது…|விவரம் கிடைக்கவில்லை|மீண்டும் முயலவும்|சேமிக்க முடியவில்லை|சேமிக்கப்பட்டது|சரிபார்க்கவும்|பெயர் அவசியம். முகவரி சேர்த்தால் அடையாளம் தவிர மற்றவற்றை நிரப்பவும்.",
 kn:"ಪೂರ್ಣ ಹೆಸರು|ಮೊಬೈಲ್ (+91, 10 ಅಂಕಿಗಳು)|ಮನೆ ಸಂಖ್ಯೆ ಮತ್ತು ರಸ್ತೆ|ಗುರುತು (ಐಚ್ಛಿಕ)|ಹಳ್ಳಿ ಅಥವಾ ನಗರ|ಜಿಲ್ಲೆ|ರಾಜ್ಯ|ಪಿನ್ ಕೋಡ್ (6 ಅಂಕಿಗಳು)|ವಿತರಣಾ ವಿಳಾಸ|ಸೇರಿಸಿಲ್ಲ|ಪ್ರೊಫೈಲ್ ಬದಲಿಸಿ|ಉಳಿಸಿ|ರದ್ದು|ಲೋಡ್ ಆಗುತ್ತಿದೆ…|ವಿವರ ಸಿಗಲಿಲ್ಲ|ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ|ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ|ಉಳಿಸಲಾಗಿದೆ|ಪರಿಶೀಲಿಸಿ|ಹೆಸರು ಕಡ್ಡಾಯ. ವಿಳಾಸ ನೀಡಿದರೆ ಗುರುತು ಹೊರತುಪಡಿಸಿ ಉಳಿದ ವಿವರ ಭರ್ತಿ ಮಾಡಿ."
};
export function copy(locale){
 const k=String(locale).toLowerCase().split(/[-_]/)[0];
 return (Object.hasOwn(labels,k)?labels[k]:labels.en).split("|");
}
