const labels={
 en:["Your account","My profile","View your account details below.","Customer","Phone number","Email","Customer ID","Support phone","Support email"],
 te:["మీ ఖాతా","నా ప్రొఫైల్","మీ ఖాతా వివరాలు ఇక్కడ చూడండి.","కస్టమర్","ఫోన్ నంబర్","ఈమెయిల్","కస్టమర్ ఐడీ","సహాయ ఫోన్ నంబర్","సహాయ ఈమెయిల్"],
 hi:["आपका खाता","मेरी प्रोफ़ाइल","अपने खाते की जानकारी यहाँ देखें।","ग्राहक","फ़ोन नंबर","ईमेल","ग्राहक आईडी","सहायता फ़ोन","सहायता ईमेल"],
 ta:["உங்கள் கணக்கு","என் சுயவிவரம்","உங்கள் கணக்கு விவரங்களை இங்கே காணவும்.","வாடிக்கையாளர்","தொலைபேசி எண்","மின்னஞ்சல்","வாடிக்கையாளர் எண்","உதவி எண்","உதவி மின்னஞ்சல்"],
 kn:["ನಿಮ್ಮ ಖಾತೆ","ನನ್ನ ಪ್ರೊಫೈಲ್","ನಿಮ್ಮ ಖಾತೆಯ ವಿವರಗಳನ್ನು ಇಲ್ಲಿ ನೋಡಿ.","ಗ್ರಾಹಕ","ಫೋನ್ ಸಂಖ್ಯೆ","ಇಮೇಲ್","ಗ್ರಾಹಕ ಐಡಿ","ಸಹಾಯವಾಣಿ","ಸಹಾಯ ಇಮೇಲ್"]
};
export function profileText(locale,brand,name,contact={}){
 const lang=String(locale).toLowerCase().split(/[-_]/)[0];
 const [account,title,description,customer,phone,email,id,supportPhone,supportEmail]=
 labels[Object.hasOwn(labels,lang)?lang:"en"];
 const displayName=typeof name==="string"&&name.trim()?name.trim():brand+" "+customer;
 const number=String(contact.phone??"").replace(/[ ()-]/g,"");
 const address=String(contact.email??"").trim();
 return {account,title,description,displayName,phone,email,id,supportPhone,supportEmail,
 number:contact.phoneVerified===true&&/^\+[1-9]\d{7,14}$/.test(number)?number:null,
 address:contact.emailVerified===true&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)?address:null};
}
