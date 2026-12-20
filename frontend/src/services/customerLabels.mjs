const labels={
 te:["ఈ పరికరంలోని కార్ట్","లోడ్ అవుతోంది…","ధరలు అందుబాటులో లేవు","కార్ట్ ఖాళీగా ఉంది","కార్ట్‌లో స్టాక్ లేదా సంఖ్య తనిఖీ చేయండి","ధర మారింది"],
 en:["Cart on this device","Loading…","Prices unavailable","Empty cart","Check stock or quantities in cart","Price changed"],
 hi:["इस डिवाइस का कार्ट","लोड हो रहा है…","कीमत उपलब्ध नहीं","कार्ट खाली है","स्टॉक या मात्रा जाँचें","कीमत बदली है"],
 ta:["இந்தச் சாதனத்தின் கூடை","ஏற்றுகிறது…","விலை கிடைக்கவில்லை","கூடை காலியாக உள்ளது","இருப்பு அல்லது அளவைச் சரிபார்க்கவும்","விலை மாறியுள்ளது"],
 kn:["ಈ ಸಾಧನದ ಕಾರ್ಟ್","ಲೋಡ್ ಆಗುತ್ತಿದೆ…","ಬೆಲೆ ಲಭ್ಯವಿಲ್ಲ","ಕಾರ್ಟ್ ಖಾಲಿಯಾಗಿದೆ","ದಾಸ್ತಾನು ಅಥವಾ ಪ್ರಮಾಣ ಪರಿಶೀಲಿಸಿ","ಬೆಲೆ ಬದಲಾಗಿದೆ"]
};
export function customerLabels(locale,state){
 const key=String(locale??"").trim().toLowerCase().split(/[-_]/)[0];
 const [title,wait,failed,empty,review,changed]=Object.hasOwn(labels,key)?labels[key]:labels.en;
 const messages={
   loading:wait,
   error:failed,
   empty:empty,
   review:review,
   changed:changed,
   ready:""
 };
 return {title,message:messages[state]};
}
