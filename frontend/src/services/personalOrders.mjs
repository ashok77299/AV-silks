export function personalOrders(list,uid,loading,error){
 if(error||typeof uid!=="string"||!uid.trim()||!Array.isArray(list))return {state:"error",rows:[]};
 if(loading)return {state:"loading",rows:[]};
 const rows=list.filter(o=>o?.userId===uid);
 return {state:rows.length?"ready":"empty",rows};
}
const copy={
 en:["Your account","My Orders","View your orders and their status.","Loading orders…","Unable to load orders. Please try again later.","No orders yet","Browse the collection"],
 te:["మీ ఖాతా","నా ఆర్డర్లు","మీ ఆర్డర్లు, వాటి స్థితి ఇక్కడ చూడండి.","ఆర్డర్లు లోడ్ అవుతున్నాయి…","ఆర్డర్లు లోడ్ కాలేదు. కాసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.","ఇంకా ఆర్డర్లు లేవు","చీరలు చూడండి"],
 hi:["आपका खाता","मेरे ऑर्डर","अपने ऑर्डर और उनकी स्थिति देखें।","ऑर्डर लोड हो रहे हैं…","ऑर्डर लोड नहीं हुए। बाद में फिर कोशिश करें।","अभी कोई ऑर्डर नहीं है","संग्रह देखें"],
 ta:["உங்கள் கணக்கு","எனது ஆர்டர்கள்","உங்கள் ஆர்டர்களின் நிலையைப் பாருங்கள்.","ஏற்றப்படுகிறது…","ஏற்ற முடியவில்லை. பிறகு முயலவும்.","ஆர்டர்கள் இல்லை","தொகுப்பைப் பார்க்கவும்"],
 kn:["ನಿಮ್ಮ ಖಾತೆ","ನನ್ನ ಆರ್ಡರ್‌ಗಳು","ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳ ಸ್ಥಿತಿ ನೋಡಿ.","ಲೋಡ್ ಆಗುತ್ತಿದೆ…","ಲೋಡ್ ಆಗಲಿಲ್ಲ. ನಂತರ ಪ್ರಯತ್ನಿಸಿ.","ಇನ್ನೂ ಆರ್ಡರ್‌ಗಳಿಲ್ಲ","ಸೀರೆಗಳನ್ನು ನೋಡಿ"]
};
export function orderLabels(locale){
 const k=String(locale).toLowerCase().split(/[-_]/)[0];
 return Object.hasOwn(copy,k)?copy[k]:copy.en;
}
