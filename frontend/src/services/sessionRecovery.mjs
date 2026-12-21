export function bounded(task,wait=12000){
 let timer;
 const alarm=new Promise((_,reject)=>{
  timer=setTimeout(()=>reject(Object.assign(new Error("Timeout"),{code:"session/timeout"})),wait);
 });
 return Promise.race([Promise.resolve().then(task),alarm]).finally(()=>clearTimeout(timer));
}
export function safeCode(e){
 return typeof e?.code==="string"&&/^(auth|session)\/[a-z-]{1,55}$/.test(e.code)?e.code:"session/failed";
}
export async function endSession(auth,signOut,host,wait=12000){
 try{host.recaptchaVerifier?.clear()}catch{/* A disposed widget cannot prevent sign-out. */}
 try{host.recaptchaVerifier=null}catch{/* Some embeds make this read-only. */}
 await bounded(()=>signOut(auth),wait);
 if(auth.currentUser!==null)throw Object.assign(new Error("Account still active"),{code:"session/active"});
}
export function sessionText(locale){
 const words={
 en:"Session check is taking longer than expected.|Retry|Sign out|Sign-out not confirmed. Retry.",
 te:"సెషన్ తనిఖీ ఆలస్యమవుతోంది.|మళ్లీ ప్రయత్నించండి|లాగ్ అవుట్|లాగ్ అవుట్ నిర్ధారణ కాలేదు. మళ్లీ ప్రయత్నించండి.",
 ta:"உள்நுழைவைச் சரிபார்க்க நேரமாகிறது.|மீண்டும் முயலவும்|வெளியேறு|வெளியேற்றம் உறுதியாகவில்லை. மீண்டும் முயலவும்.",
 hi:"सत्र की जाँच में देर हो रही है।|फिर प्रयास करें|साइन आउट|साइन आउट की पुष्टि नहीं हुई। फिर प्रयास करें।",
 kn:"ಸೆಷನ್ ಪರಿಶೀಲನೆ ವಿಳಂಬವಾಗಿದೆ.|ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ|ಲಾಗ್ ಔಟ್|ಲಾಗ್ ಔಟ್ ದೃಢಪಟ್ಟಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
 };
 const k=String(locale).toLowerCase().split(/[-_]/)[0];
 return (Object.hasOwn(words,k)?words[k]:words.en).split("|");
}
