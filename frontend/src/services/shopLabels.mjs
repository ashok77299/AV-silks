const table={
 en:["OFF","In stock","Out of stock","Only # left","Available","Add to Cart","Added","New","Buy Now","Free Delivery"],
 te:["తగ్గింపు","స్టాక్‌లో ఉంది","స్టాక్ లేదు","# మాత్రమే మిగిలాయి","అందుబాటులో ఉంది","కార్ట్‌లో చేర్చండి","చేర్చారు","కొత్తది","ఇప్పుడే కొనండి","ఉచిత డెలివరీ"],
 hi:["छूट","स्टॉक में है","स्टॉक में नहीं है","सिर्फ़ # बाकी","उपलब्ध है","कार्ट में डालें","जोड़ दिया","नया","अभी खरीदें","मुफ़्त डिलीवरी"],
 ta:["தள்ளுபடி","இருப்பில் உள்ளது","இருப்பில் இல்லை","# மட்டுமே மீதம்","கிடைக்கும்","கூடையில் சேர்க்கவும்","சேர்க்கப்பட்டது","புதியது","இப்போது வாங்கவும்","இலவச டெலிவரி"],
 kn:["ರಿಯಾಯಿತಿ","ದಾಸ್ತಾನಿದೆ","ದಾಸ್ತಾನಿಲ್ಲ","# ಮಾತ್ರ ಉಳಿದಿವೆ","ಲಭ್ಯವಿದೆ","ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ","ಸೇರಿಸಲಾಗಿದೆ","ಹೊಸದು","ಈಗ ಖರೀದಿಸಿ","ಉಚಿತ ವಿತರಣೆ"]
};
export function shopLabels(locale){
 const k=String(locale).toLowerCase().split(/[-_]/)[0];
 const [off,available,empty,left,unknown,add,added,fresh,buy,free]=Object.hasOwn(table,k)?table[k]:table.en;
 return {off,available,empty,unknown,add,added,fresh,buy,free,
 low:n=>k==="te"&&n===1?"ఒక్కటే మిగిలింది":left.replace("#",String(n))};
}
export async function readDrawerName(uid,read){
 if(!uid)return "";
 try {
   const value=await read(uid);
   return typeof value==="string"?value.trim():"";
 } catch {return ""}
}
