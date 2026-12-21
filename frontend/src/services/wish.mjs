const translations={
 en:"My Wishlist|Save to wishlist|Remove from wishlist|Share product|Copy link|Copied|Close|No saved sarees yet. Tap a heart to save one.|Browse sarees|Loading…|Try again|Saree unavailable|This preview link works only on this device. WhatsApp includes the name and price only.|Select and copy the link below.|Wishlist could not be updated.|Share",
 te:"నా ఇష్టమైన చీరలు|ఇష్టమైన వాటిలో చేర్చండి|జాబితా నుంచి తీసేయండి|చీరను షేర్ చేయండి|లింక్ కాపీ చేయండి|కాపీ అయింది|మూసివేయండి|ఇంకా చీరలు సేవ్ చేయలేదు. సేవ్ చేయడానికి హార్ట్ నొక్కండి.|చీరలు చూడండి|లోడ్ అవుతోంది…|మళ్లీ ప్రయత్నించండి|చీర అందుబాటులో లేదు|ఈ లింక్ ఈ పరికరంలోనే పనిచేస్తుంది. WhatsAppలో పేరు, ధర మాత్రమే వెళ్తాయి.|కింద లింక్ ఎంచుకుని కాపీ చేయండి.|జాబితా మార్చలేకపోయాం.|షేర్ చేయండి",
 hi:"मेरी पसंद|पसंद में जोड़ें|पसंद से हटाएँ|साड़ी साझा करें|लिंक कॉपी करें|कॉपी हुआ|बंद करें|अभी कोई साड़ी नहीं है। सहेजने के लिए दिल दबाएँ।|साड़ियाँ देखें|लोड हो रहा है…|फिर प्रयास करें|साड़ी उपलब्ध नहीं है|यह लिंक इसी डिवाइस पर खुलेगा। WhatsApp पर केवल नाम और कीमत जाएँगे।|नीचे का लिंक चुनकर कॉपी करें।|सूची बदल नहीं सकी।|साझा करें",
 ta:"என் விருப்பங்கள்|விருப்பங்களில் சேர்|விருப்பங்களிலிருந்து நீக்கு|சேலையைப் பகிர்|இணைப்பை நகலெடு|நகலெடுக்கப்பட்டது|மூடு|சேலைகள் சேமிக்கப்படவில்லை. இதயத்தை அழுத்திச் சேமிக்கவும்.|சேலைகளைப் பார்|ஏற்றுகிறது…|மீண்டும் முயலவும்|சேலை கிடைக்கவில்லை|இந்த இணைப்பு இந்த சாதனத்தில் மட்டுமே இயங்கும். WhatsApp இல் பெயரும் விலையும் மட்டும் பகிரப்படும்.|கீழே உள்ள இணைப்பைத் தேர்ந்தெடுத்து நகலெடுக்கவும்.|பட்டியலை மாற்ற முடியவில்லை.|பகிர்",
 kn:"ನನ್ನ ಮೆಚ್ಚಿನವು|ಮೆಚ್ಚಿನವುಗಳಿಗೆ ಸೇರಿಸಿ|ಪಟ್ಟಿಯಿಂದ ತೆಗೆದುಹಾಕಿ|ಸೀರೆಯನ್ನು ಹಂಚಿಕೊಳ್ಳಿ|ಲಿಂಕ್ ನಕಲಿಸಿ|ನಕಲಾಗಿದೆ|ಮುಚ್ಚಿ|ಸೀರೆಗಳನ್ನು ಉಳಿಸಿಲ್ಲ. ಉಳಿಸಲು ಹೃದಯ ಒತ್ತಿ.|ಸೀರೆಗಳನ್ನು ನೋಡಿ|ಲೋಡ್ ಆಗುತ್ತಿದೆ…|ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ|ಸೀರೆ ಲಭ್ಯವಿಲ್ಲ|ಈ ಲಿಂಕ್ ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ತೆರೆಯುತ್ತದೆ. WhatsApp ಮೂಲಕ ಹೆಸರು ಮತ್ತು ಬೆಲೆ ಮಾತ್ರ ಹಂಚಲಾಗುತ್ತದೆ.|ಕೆಳಗಿನ ಲಿಂಕ್ ಆಯ್ಕೆ ಮಾಡಿ ನಕಲಿಸಿ.|ಪಟ್ಟಿ ಬದಲಿಸಲಾಗಲಿಲ್ಲ.|ಹಂಚಿಕೊಳ್ಳಿ"
};
export function wishText(locale){
 const key=String(locale).toLowerCase().split(/[-_]/)[0];
 return (Object.hasOwn(translations,key)?translations[key]:translations.en).split("|");
}
export function validId(id){
 return typeof id==="string"&&id.trim().length>0&&!/[\/\u0000-\u001f]/.test(id)&&id!=="."&&id!=="..";
}
export function productShare(product,origin,preview){
 if(!validId(product?.id))throw Error("Invalid product");
 const site=new URL(origin);
 if(!["https:","http:"].includes(site.protocol))throw Error("Invalid address");
 const url=site.origin+"/product/"+encodeURIComponent(product.id);
 const local=preview||site.protocol!=="https:"||["localhost","127.0.0.1","[::1]"].includes(site.hostname);
 const price=Number(product.salePrice||product.price);
 const title="AV Silks · "+String(product.name||"Saree").trim();
 const text=title+(Number.isFinite(price)&&price>0?" · ₹"+price.toLocaleString("en-IN"):"");
 return {url,title,text,local,whatsapp:"https://wa.me/?text="+encodeURIComponent(local?text:text+"\n"+url)};
}
export function savedItems(ids,products){
 const byId=new Map(products.map(p=>[p.id,p]));
 return [...ids].map(id=>({id,product:byId.get(id)}));
}
