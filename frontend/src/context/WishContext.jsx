import {createContext,useContext,useEffect,useRef,useState} from "react";
import {useNavigate} from "react-router-dom";
import {getFirestore,collection,doc,onSnapshot,serverTimestamp,setDoc,deleteDoc} from "firebase/firestore";
import {auth} from "../firebase";
import {useLocale} from "./LocaleContext";
import {productShare,validId,wishText} from "../services/wish.mjs";
import "./Wish.css";
const Context=createContext(null);
export const useWish=()=>useContext(Context);
function ShareSheet({item,close,t}){
 const dialog=useRef(null),input=useRef(null);
 const [message,say]=useState("");
 const s=productShare(item,window.location.origin,import.meta.env.VITE_USE_FIREBASE_EMULATORS==="true");
 useEffect(()=>{
  const d=dialog.current;
  if(d.showModal)d.showModal();else d.setAttribute("open","");
  return ()=>d.close?.();
 },[]);
 async function copy(){
  try{await navigator.clipboard.writeText(s.url);say(t[5])}
  catch{input.current?.focus();input.current?.select();say(t[13])}
 }
 async function share(){
  try{await navigator.share({title:s.title,text:s.text,...(s.local?{}:{url:s.url})})}
  catch(e){if(e.name!=="AbortError")say(t[13])}
 }
 return <dialog ref={dialog} className="av-share" aria-labelledby="av-share-title" onCancel={close}>
  <h2 id="av-share-title">{t[3]}</h2><p dir="auto">{s.text}</p>
  {s.local&&<small>{t[12]}</small>}
  <input ref={input} value={s.url} aria-label={t[4]} readOnly onFocus={e=>e.target.select()}/>
  <div className="av-wish-actions">
   <a href={s.whatsapp} target="_blank" rel="noopener noreferrer" style={{background:"#14624d"}}>WhatsApp</a>
   <button onClick={copy}>{t[4]}</button>
   {typeof navigator.share==="function"&&<button onClick={share}>{t[15]}</button>}
   <button onClick={close}>{t[6]}</button>
  </div>
  <p role="status">{message}</p>
 </dialog>;
}
export function WishProvider({uid,children}){
 const navigate=useNavigate(),{locale}=useLocale(),t=wishText(locale);
 const [ids,setIds]=useState(new Set()),[state,setState]=useState(uid?"loading":"ready");
 const [item,share]=useState(null),[retry,reload]=useState(0),[busy,lock]=useState(false);
 const working=useRef(false);
 useEffect(()=>{
  if(!uid)return;
  let active=true;
  setState("loading");
  const fail=()=>{if(active){setIds(new Set());setState("error")}};
  const timer=setTimeout(fail,16000);
  const off=onSnapshot(collection(getFirestore(auth.app),"wishlists",uid,"items"),{includeMetadataChanges:true},snap=>{
   if(!active||snap.metadata.fromCache||snap.metadata.hasPendingWrites||auth.currentUser?.uid!==uid)return;
   clearTimeout(timer);
   setIds(new Set(snap.docs.map(d=>d.id)));setState("ready");
  },()=>{clearTimeout(timer);fail()});
  return ()=>{active=false;clearTimeout(timer);off()};
 },[uid,retry]);
 async function toggle(id){
  if(!uid||auth.currentUser?.uid!==uid){navigate("/login");return}
  if(state==="error"){reload(n=>n+1);return}
  if(working.current||state!=="ready"||!validId(id))return;
  working.current=true;lock(true);
  try{
   const target=doc(getFirestore(auth.app),"wishlists",uid,"items",id);
   if(ids.has(id))await deleteDoc(target);
   else await setDoc(target,{savedAt:serverTimestamp()});
  }catch{if(auth.currentUser?.uid===uid)setState("error")}
  finally{working.current=false;lock(false)}
 }
 return <Context.Provider value={{ids,toggle,share,t,state,busy,retry:()=>reload(n=>n+1)}}>
  {state==="error"&&<div className="av-wish-error" role="alert">{t[14]} <button onClick={()=>reload(n=>n+1)}>{t[10]}</button></div>}
  {children}
  {item&&<ShareSheet item={item} close={()=>share(null)} t={t}/>}
 </Context.Provider>;
}
