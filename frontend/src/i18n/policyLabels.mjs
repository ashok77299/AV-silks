const labels = {
  en: ["Privacy Policy","Terms & Conditions","Home","Contact support","Language"],
  te: ["గోప్యతా విధానం","నిబంధనలు, షరతులు","హోమ్","సహాయం కోసం సంప్రదించండి","భాష"],
  hi: ["गोपनीयता नीति","नियम और शर्तें","होम","सहायता से संपर्क करें","भाषा"],
  kn: ["ಗೌಪ್ಯತಾ ನೀತಿ","ನಿಯಮಗಳು ಮತ್ತು ಷರತ್ತುಗಳು","ಮುಖಪುಟ","ಸಹಾಯಕ್ಕಾಗಿ ಸಂಪರ್ಕಿಸಿ","ಭಾಷೆ"],
  ta: ["தனியுரிமைக் கொள்கை","விதிமுறைகளும் நிபந்தனைகளும்","முகப்பு","உதவிக்குத் தொடர்புகொள்ளுங்கள்","மொழி"]
};
export function policyLanguage(locale) {
  const code = String(locale).toLowerCase().split(/[-_]/)[0];
  return Object.hasOwn(labels,code) ? code : "en";
}
export function policyLabels(locale) {
  const [privacy,terms,home,contact,language] = labels[policyLanguage(locale)];
  return {privacy,terms,home,contact,language};
}
