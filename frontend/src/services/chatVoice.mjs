import {createSpeechRecognition} from "./voiceSearch.js";
import {speakText,cancelSpeech} from "./textToSpeech.js";
import {getLocaleMeta} from "../i18n/locale.js";

const words={
te:["మాట్లాడండి","వినండి","ఆపండి","పంపండి","వాయిస్ అందుబాటులో లేదు. టైప్ చేయండి.","బ్రౌజర్ మీ ఆడియోను సర్వర్‌కు పంపవచ్చు. వ్యక్తిగత వివరాలు చెప్పకండి.","చీర పేరు లేదా ధర","చాట్ క్లియర్"],
en:["Speak","Listen","Stop","Send","Voice unavailable. Please type.","Your browser may send audio to a server. Avoid personal details.","Saree or price","Clear chat"],
hi:["बोलें","सुनें","रोकें","भेजें","आवाज़ उपलब्ध नहीं है। टाइप करें।","ब्राउज़र ऑडियो सर्वर को भेज सकता है। निजी जानकारी न बोलें।","साड़ी या कीमत","चैट साफ़ करें"],
ta:["பேசவும்","கேட்க","நிறுத்து","அனுப்பு","குரல் வசதி இல்லை. தட்டச்சு செய்யவும்.","உலாவி ஒலியை சேவையகத்திற்கு அனுப்பலாம். தனிப்பட்ட தகவல்களைச் சொல்ல வேண்டாம்.","சேலை அல்லது விலை","அரட்டையை அழி"],
kn:["ಮಾತನಾಡಿ","ಕೇಳಿ","ನಿಲ್ಲಿಸಿ","ಕಳುಹಿಸಿ","ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಟೈಪ್ ಮಾಡಿ.","ಬ್ರೌಸರ್ ಧ್ವನಿಯನ್ನು ಸರ್ವರ್‌ಗೆ ಕಳುಹಿಸಬಹುದು. ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ ಹೇಳಬೇಡಿ.","ಸೀರೆ ಅಥವಾ ಬೆಲೆ","ಚಾಟ್ ತೆರವುಗೊಳಿಸಿ"]
};
export const labelsFor=locale=>words[getLocaleMeta(locale).code]||words.en;
export function readLanguage(text,locale){
 for(const [re,tag] of [[/[\u0c00-\u0c7f]/,"te-IN"],[/[\u0900-\u097f]/,"hi-IN"],[/[\u0b80-\u0bff]/,"ta-IN"],[/[\u0c80-\u0cff]/,"kn-IN"]]){
  if(re.test(text))return tag;
 }
 return /[a-z]/i.test(text)?"en-IN":getLocaleMeta(locale).intlLocale;
}
export function voiceSession(locale,state,draft,runtime=globalThis){
 let mic=null,version=0,reading=false;
 function stop(silent=false){
  version++;
  const old=mic;
  mic=null;
  if(old){
   old.onresult=old.onerror=old.onend=null;
   try{old.abort()}catch{}
  }
  if(reading){reading=false;try{cancelSpeech(runtime)}catch{}}
  if(!silent)state("idle");
 }
 function listen(){
  stop(true);
  const n=version;
  const finish=(mode)=>{if(n===version){stop(true);state(mode)}};
  try{
   mic=createSpeechRecognition({runtime,language:getLocaleMeta(locale).intlLocale});
   if(!mic)return finish("error");
   mic.onresult=e=>{
    if(n!==version)return;
    const text=String(e.results?.[0]?.[0]?.transcript??"").trim().slice(0,120);
    finish(text?"idle":"error");
    if(text)draft(text);
   };
   mic.onerror=()=>finish("error");
   mic.onend=()=>finish("idle");
   state("mic");mic.start();
  }catch{finish("error")}
 }
 function read(text){
  stop(true);
  const n=version;
  const end=mode=>{if(n===version){reading=false;version++;state(mode)}};
  try{
   state("audio");reading=true;
   if(!speakText({runtime,text:Array.from(text).slice(0,1800).join(""),language:readLanguage(text,locale),
     onEnd:()=>end("idle"),onError:()=>end("error")}))end("error");
  }catch{end("error")}
 }
 return {listen,read,stop};
}
