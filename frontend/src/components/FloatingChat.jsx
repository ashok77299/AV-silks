import {useRef,useState} from "react";
import {useLocation,useMatch} from "react-router-dom";
import {BRAND} from "../config/branding";
import {useLocale} from "../context/LocaleContext";
import ShopChat from "./ShopChat.jsx";

const labels={
 te:["చాట్","మూసివేయండి"],en:["Chat","Close"],
 hi:["चैट","बंद करें"],ta:["அரட்டை","மூடு"],kn:["ಚಾಟ್","ಮುಚ್ಚಿ"]
};

import {scopeFor} from "../services/inventoryHelp.mjs";
export default function FloatingChat({accountId,user,session}){
 const location=useLocation();
 const scope=scopeFor(user,session,location.pathname);
 const match=useMatch("/product/:id");
 const currentId=match?.params.id??null;
 return <Panel key={JSON.stringify([location.key,location.pathname,accountId??null,scope,BRAND.name])}
   currentId={currentId} scope={scope}/>;
}

function Panel({currentId,scope}){
 const {locale}=useLocale();
 const [chat,close]=labels[locale]||labels.en;
 const [open,setOpen]=useState(false);
 const dialog=useRef(null);
 const trigger=useRef(null);
 const title=BRAND.name+" · "+chat;
 function launch(){
   if(!dialog.current||dialog.current.open)return;
   dialog.current.showModal();
   setOpen(true);
 }
 function dismiss(){
   setOpen(false);
   trigger.current?.focus({preventScroll:true});
 }
 return <>
 <button type="button" ref={trigger} onClick={launch}
  aria-label={title} aria-haspopup="dialog" aria-expanded={open}
  aria-controls="shop-chat-dialog"
  style={{position:"fixed",right:14,bottom:"calc(104px + env(safe-area-inset-bottom, 0px))",
    zIndex:900,minHeight:48,padding:"10px 16px",borderRadius:28,
    background:"#641633",color:"#fff",border:"1px solid #f2d394",
    boxShadow:"0 4px 16px #38102738",cursor:"pointer",display:"flex",gap:8,alignItems:"center"}}>
  <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
   <path d="M6 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-5 4Z M6 9h12 M6 13h8"/>
  </svg>{chat}
 </button>
 <dialog id="shop-chat-dialog" ref={dialog} aria-labelledby="shop-chat-heading"
   onClose={dismiss} onClick={e=>{if(e.target===e.currentTarget)dialog.current.close()}}
   style={{position:"fixed",inset:0,margin:"auto",width:"min(94vw,460px)",
    maxWidth:"94vw",maxHeight:"85dvh",padding:0,border:0,borderRadius:18,
    background:"#fffdf9",boxShadow:"0 14px 60px #23041950",overflowY:"auto",overscrollBehavior:"contain"}}>
  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,
   background:"#591431",color:"white",padding:"8px 12px",position:"sticky",top:0,zIndex:1}}>
   <strong id="shop-chat-heading" style={{overflowWrap:"anywhere"}}>{title}</strong>
   <button type="button" aria-label={close} onClick={()=>dialog.current.close()}
    style={{minWidth:44,minHeight:44,border:0,borderRadius:22,fontSize:24,background:"#fff8ed",color:"#591431",cursor:"pointer"}}>×</button>
  </div>
  {open&&<ShopChat currentId={currentId} scope={scope}/>}
 </dialog>
 </>;
}
