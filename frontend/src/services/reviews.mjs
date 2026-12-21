export function validReview(r){
 return Number.isInteger(r?.stars)&&r.stars>=1&&r.stars<=5&&typeof r.body==="string"&&
   r.body===r.body.trim()&&r.body.length>0&&r.body.length<=400;
}
export function summary(rows){
 const approved=rows.filter(r=>r.status==="approved"&&validReview(r));
 return {approved,average:approved.length?(approved.reduce((s,r)=>s+r.stars,0)/approved.length).toFixed(1):null};
}
const strings={
 en:"Ratings & reviews|No reviews yet|Only verified buyers can review after delivery.|Rate this saree|Write a review|Submit for approval|Awaiting approval|Approve|Reject|Review not published|Could not complete this action. Please retry.|Loading…|Do not include personal details.|Rating|Pending reviews|Approved",
 te:"రేటింగులు, సమీక్షలు|ఇంకా సమీక్షలు లేవు|కొనుగోలు ధృవీకరణ, డెలివరీ తర్వాతే సమీక్ష రాయవచ్చు.|ఈ చీరకు రేటింగ్ ఇవ్వండి|మీ అభిప్రాయం రాయండి|ఆమోదానికి పంపండి|ఆమోదం కోసం వేచి ఉంది|ఆమోదించండి|తిరస్కరించండి|సమీక్ష ప్రచురించలేదు|పూర్తి కాలేదు. మళ్లీ ప్రయత్నించండి.|లోడ్ అవుతోంది…|వ్యక్తిగత వివరాలు రాయవద్దు.|రేటింగ్|పరిశీలించాల్సిన సమీక్షలు|ఆమోదించారు",
 hi:"रेटिंग और समीक्षाएँ|अभी कोई समीक्षा नहीं|डिलीवरी के बाद केवल सत्यापित खरीदार समीक्षा कर सकते हैं।|रेटिंग दें|समीक्षा लिखें|स्वीकृति के लिए भेजें|स्वीकृति बाकी है|स्वीकार करें|अस्वीकार करें|प्रकाशित नहीं हुई|फिर कोशिश करें|लोड हो रहा है…|निजी जानकारी न लिखें।|रेटिंग|लंबित समीक्षाएँ|स्वीकृत",
 ta:"மதிப்பீடும் விமர்சனமும்|இன்னும் விமர்சனம் இல்லை|விநியோகத்திற்குப் பின் உறுதிப்படுத்தப்பட்ட வாங்குபவர் மட்டுமே எழுதலாம்.|மதிப்பிடுக|விமர்சனம் எழுதுக|ஒப்புதலுக்கு அனுப்பு|ஒப்புதலுக்காக காத்திருக்கிறது|ஏற்கவும்|நிராகரி|வெளியிடப்படவில்லை|மீண்டும் முயலவும்|ஏற்றுகிறது…|தனிப்பட்ட தகவல்களை எழுத வேண்டாம்.|மதிப்பீடு|நிலுவையில் உள்ளவை|ஏற்கப்பட்டது",
 kn:"ರೇಟಿಂಗ್ ಮತ್ತು ವಿಮರ್ಶೆಗಳು|ಇನ್ನೂ ವಿಮರ್ಶೆ ಇಲ್ಲ|ವಿತರಣೆಯ ನಂತರ ದೃಢೀಕೃತ ಖರೀದಿದಾರರು ಮಾತ್ರ ಬರೆಯಬಹುದು.|ರೇಟಿಂಗ್ ನೀಡಿ|ವಿಮರ್ಶೆ ಬರೆಯಿರಿ|ಅನುಮೋದನೆಗೆ ಕಳುಹಿಸಿ|ಅನುಮೋದನೆ ಬಾಕಿ|ಅನುಮೋದಿಸಿ|ತಿರಸ್ಕರಿಸಿ|ಪ್ರಕಟವಾಗಿಲ್ಲ|ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ|ಲೋಡ್ ಆಗುತ್ತಿದೆ…|ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ ಬರೆಯಬೇಡಿ.|ರೇಟಿಂಗ್|ಬಾಕಿ ವಿಮರ್ಶೆಗಳು|ಅನುಮೋದಿಸಲಾಗಿದೆ"
};
export function reviewText(locale){
 const k=String(locale).toLowerCase().split(/[-_]/)[0];
 return (Object.hasOwn(strings,k)?strings[k]:strings.en).split("|");
}
