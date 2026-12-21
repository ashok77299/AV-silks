import {stockStatus} from "./productReply.mjs";
const copy={
 en:["Product details","Product description","No description available yet.","Product not found","Stock unavailable","View cart","Close image","Back","Loading…","Price unavailable","Shopping cart","Clear cart"],
 te:["చీర వివరాలు","చీర గురించి","వివరణ ఇంకా అందుబాటులో లేదు.","చీర వివరాలు దొరకలేదు.","స్టాక్ వివరాలు లేవు","కార్ట్ చూడండి","చిత్రాన్ని మూసివేయండి","వెనక్కి","లోడ్ అవుతోంది…","ధర అందుబాటులో లేదు","నా కార్ట్","కార్ట్ ఖాళీ చేయండి"],
 hi:["उत्पाद विवरण","उत्पाद के बारे में","विवरण अभी उपलब्ध नहीं है।","उत्पाद नहीं मिला","स्टॉक की जानकारी नहीं है","कार्ट देखें","तस्वीर बंद करें","वापस","लोड हो रहा है…","कीमत उपलब्ध नहीं","मेरी कार्ट","कार्ट खाली करें"],
 ta:["சேலை விவரங்கள்","சேலை பற்றி","விளக்கம் இன்னும் கிடைக்கவில்லை.","சேலை கிடைக்கவில்லை","இருப்பு விவரம் இல்லை","கூடையைப் பார்க்கவும்","படத்தை மூடு","திரும்பு","ஏற்றுகிறது…","விலை கிடைக்கவில்லை","என் கூடை","கூடையை காலி செய்"],
 kn:["ಸೀರೆಯ ವಿವರಗಳು","ಸೀರೆಯ ಬಗ್ಗೆ","ವಿವರಣೆ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ.","ಸೀರೆ ಸಿಗಲಿಲ್ಲ","ದಾಸ್ತಾನಿನ ಮಾಹಿತಿ ಇಲ್ಲ","ಕಾರ್ಟ್ ನೋಡಿ","ಚಿತ್ರ ಮುಚ್ಚಿ","ಹಿಂದೆ","ಲೋಡ್ ಆಗುತ್ತಿದೆ…","ಬೆಲೆ ಲಭ್ಯವಿಲ್ಲ","ನನ್ನ ಕಾರ್ಟ್","ಕಾರ್ಟ್ ಖಾಲಿ ಮಾಡಿ"]
};
export function details(locale,product){
 const key=String(locale).toLowerCase().split(/[-_]/)[0];
 const lang=Object.hasOwn(copy,key)?key:"en";
 const [title,about,missing,absent,unknown,cart,close,back,loading,noPrice,basket,clear]=copy[lang];
 const d=product?.description;
 const text=[product?.descriptions?.[lang],d?.[lang],d,product?.desc].find(v=>typeof v==="string"&&v.trim());
 return {title,about,description:text?.trim()||missing,absent,unknown,cart,close,back,loading,noPrice,basket,clear};
}
export function money(n){
 return Number.isFinite(n)&&n>0?"₹"+n.toLocaleString("en-IN",{maximumFractionDigits:2}):"—";
}
export function purchaseState(p,loading=false,error=""){
 if(loading||error||!p?.id||p.active===false)return "unknown";
 const stock=stockStatus(p.stock);
 if(stock!=="available")return stock;
 const price=p.salePrice??p.price;
 return typeof price==="number"&&Number.isFinite(price)&&price>0?"available":"noPrice";
}
