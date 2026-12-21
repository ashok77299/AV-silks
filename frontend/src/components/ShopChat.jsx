import {pairIds,wantsComparison,candidates,compare} from "../services/compareSilks.mjs";
import {occasion} from "../services/occasion.mjs";
import {shopHelp} from "../services/shopHelp.mjs";
import {useState,useEffect,useRef} from "react";
import {labelsFor,voiceSession} from "../services/chatVoice.mjs";
import {Link} from "react-router-dom";
import {BRAND} from "../config/branding";
import {useProducts} from "../context/ProductContext";
import {useLocale} from "../context/LocaleContext";
import {answer} from "../services/shopChat.mjs";

import {productTurn,productReply} from "../services/productReply.mjs";
import {inventoryOptions,inventoryHelp} from "../services/inventoryHelp.mjs";
export default function ShopChat({currentId=null,scope=""}){
 const [turn,setTurn]=useState(null);
 const {products=[],loading,error}=useProducts();
 const {locale,t}=useLocale();
 const [q,setQ]=useState("");
 const [draft,setDraft]=useState("");
 const [mode,setMode]=useState("idle");
 const voice=useRef(null), output=useRef(null);
 const [speak,listen,stop,send,unavailable,notice,placeholder,clear]=labelsFor(locale);
 useEffect(()=>{
  const v=voiceSession(locale,setMode,setDraft);
  voice.current=v;
  setMode("idle");
  const hide=()=>{if(document.hidden)v.stop()};
  document.addEventListener("visibilitychange",hide);
  return ()=>{document.removeEventListener("visibilitychange",hide);v.stop(true);voice.current=null};
 },[locale,currentId]);
 function readAnswer(){
  const copy=output.current.cloneNode(true);
  copy.querySelectorAll("button,select,[data-question]").forEach(n=>n.remove());
  copy.querySelectorAll("div,p,strong,b,a,label").forEach(n=>n.append(" "));
  voice.current?.read(copy.textContent.trim());
 }
 const current=currentId?products.find(p=>p.id===currentId):null;
 const reply=productReply(turn,current,/[\u0c00-\u0c7f]/u.test(q)?"te":locale,loading,error);
 const comparing=wantsComparison(q);
 const help=shopHelp(q,BRAND.name,locale);
 const picks=occasion(loading||error?[]:products,q,locale,help?.id);
 const staff=inventoryHelp(scope,q,products,locale,loading,error);
 const result=q&&!staff&&!turn&&!comparing&&!picks&&!help&&!loading&&!error?answer(products,q,locale):[];
 const ask=value=>{voice.current?.stop();setTurn(prev=>productTurn(value,currentId,prev));setQ(value.trim());setDraft("")};
 const btn={padding:"10px 14px",minHeight:44,borderRadius:12,
  border:"1px solid #bf9f85",background:"#fff8ef",color:"#591431",cursor:"pointer"};
 return <section style={{padding:14,color:"#42152a",overflowWrap:"anywhere"}}>
 <p>చీర పేరు, బడ్జెట్ లేదా సంరక్షణ గురించి అడగండి. వ్యక్తిగత వివరాలు ఇవ్వకండి.</p>
 <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
 {inventoryOptions(scope,locale).map(x=><button key={x} style={btn} type="button" onClick={()=>ask(x)}>{x}</button>)}
 {currentId&&(locale==="te"?["ఈ చీర ధర ఎంత","స్టాక్ ఉందా","తగ్గింపు"]:["Price","In stock","Discount"]).map(x=>
 <button style={btn} type="button" key={x} onClick={()=>ask(x)}>{x}</button>)}
 {["ధర్మవరం","పట్టు","₹5000 లోపు","పెళ్లి సలహా","పండుగ",locale==="te"?"చీరలు పోల్చండి":"Compare","పెళ్లి ₹5000 లోపు","పట్టు సంరక్షణ","రిటర్న్",locale==="te"?"సహాయం":"Help"].map(x=>
  <button style={btn} type="button" key={x} onClick={()=>ask(x)}>{x}</button>)}
 </div>
 <div ref={output} aria-live="polite" style={{overflowWrap:"anywhere"}}>
 {q&&<><p data-question="true" style={{textAlign:"right"}}>{help ? (locale==="te"||/[\u0c00-\u0c7f]/u.test(q)?"మీ ప్రశ్న":"Your question") : q}</p>
 {staff ? <p style={{whiteSpace:"pre-line"}}>{staff}</p> : reply ? <section style={{background:"#fff1df",padding:14,borderRadius:14}}>
 <b>{!loading&&!error&&current?.active===true?current.name:BRAND.name}</b>
 <p>{reply}</p>
 {turn.kind==="price"&&!loading&&!error&&current?.stock>=2&&
 <button type="button" style={btn} onClick={()=>ask(locale==="te"?"రెండు అయితే?":"Two")}>{locale==="te"?"రెండు అయితే?":"Two?"}</button>}
 </section> : comparing ? (loading?"లోడ్ అవుతోంది…":error?"ప్రస్తుతం ధరలు అందుబాటులో లేవు.":
 <SilkComparison key={q} question={q} products={products} locale={/[\u0c00-\u0c7f]/u.test(q)?"te":locale}/>) : picks ? <section style={{background:"#fff3dd",padding:14,borderRadius:12}}>
 <strong>{BRAND.name}</strong>
 <p>{loading?"లోడ్ అవుతోంది…":error?"ప్రస్తుతం వివరాలు అందుబాటులో లేవు.":picks.message}</p>
 {picks.rows.map(p=><Link key={p.id} to={"/product/"+encodeURIComponent(p.id)}
 style={{display:"block",padding:"12px 0",color:"#631533"}}>{p.name} · ₹{p.price.toLocaleString("en-IN")}</Link>)}
 </section> : help ? <section style={{background:"#f8efdf",borderRadius:14,padding:14}}>
 <strong>{help.brand}</strong>
 <p>{help.message}</p>
 {help.options?.map(label=><button type="button" key={label} style={btn} onClick={()=>ask(label)}>{label}</button>)}
 {help.path && <Link to={help.path}>{t(help.id==="orders"?"nav.myOrders":help.id==="cart"?"nav.myCart":"nav.loginRegister")}</Link>}
 </section> : loading?"చీరలు లోడ్ అవుతున్నాయి…":error?"ప్రస్తుతం వివరాలు అందుబాటులో లేవు.":
 result.length?<><b>స్టాక్‌లో ఉన్న వాటిలో నా సూచనలు</b>
 {result.map(p=><Link key={p.id} style={{display:"block",padding:"10px 0",color:"#661437"}}
 to={"/product/"+encodeURIComponent(p.id)}>{p.name} · ₹{p.price.toLocaleString("en-IN")}</Link>)}</>:
 "సరిపోలే చీరలు కనిపించలేదు. వేరే పేరు లేదా ధరతో వెతకండి."}</>}
 </div>
 <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:12}}>
 {mode==="mic"||mode==="audio"?
 <button type="button" style={btn} onClick={()=>voice.current?.stop()}>■ {stop}</button>:
 <>
 <button type="button" style={btn} disabled={!!draft.trim()} aria-describedby="voice-notice" onClick={()=>voice.current?.listen()}>🎙 {speak}</button>
 {q&&!staff&&<button type="button" style={btn} onClick={readAnswer}>🔊 {listen}</button>}
 </>}
 </div>
 <small id="voice-notice">{notice}</small>
 {mode==="error"&&<p role="status">{unavailable}</p>}
 <form style={{display:"flex",gap:8,marginTop:14}} onSubmit={e=>{e.preventDefault();ask(draft)}}>
 <input style={{...btn,minWidth:0,flex:1,cursor:"text",fontSize:16}} maxLength={120}
 aria-label={placeholder} placeholder={placeholder} autoComplete="off"
 value={draft} onChange={e=>{voice.current?.stop();setDraft(e.target.value)}}/>
 <button style={{...btn,background:"#661437",color:"white"}} disabled={!draft.trim()}>{send}</button>
 </form>
 {q&&<button style={btn} type="button" onClick={()=>ask("")}>{clear}</button>}
 </section>
}

function SilkComparison({products,locale,question}){
 const rows=candidates(products);
 const [ids,setIds]=useState(()=>pairIds(rows,question));
 const match=compare(rows,...ids);
 const tr=(te,en)=>/^te/i.test(locale)?te:en;
 const money=n=>(n/100).toLocaleString("en-IN",{style:"currency",currency:"INR"});
 if(rows.length<2)return <p>{tr("పోలికకు కనీసం రెండు చీరలు స్టాక్‌లో ఉండాలి.","At least two available sarees are required.")}</p>;
 const stale=ids.some(id=>id&&!rows.some(p=>p.id===id));
 return <section style={{padding:12,background:"#fff4df",borderRadius:14}}>
 <strong>{match?tr("స్టాక్‌లో ఉన్న చీరల ధరల పోలిక","Price comparison of available sarees"):tr("రెండు వేర్వేరు చీరలు ఎంచుకోండి","Select two different sarees")}</strong>
 {stale&&<p>{tr("ఒక చీర అందుబాటులో లేదు. మళ్లీ ఎంచుకోండి.","An item is unavailable. Choose again.")}</p>}
 <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:10}}>
 {[0,1].map(i=><div key={i}>
 <label>{tr("చీర","Saree")} {i+1}
 <select style={{width:"100%",minHeight:46,fontSize:16,borderRadius:10}} value={rows.some(p=>p.id===ids[i])?ids[i]:""}
 onChange={e=>{const next=[...ids];next[i]=e.target.value;setIds(next)}}>
 <option value="">{tr("ఎంచుకోండి","Select")}</option>
 {rows.map((p,k)=><option key={p.id} value={p.id} disabled={ids[1-i]===p.id}>{k+1}. {p.name} · {money(p.price)}</option>)}
 </select></label>
 {match&&<div style={{paddingTop:10}}>
 <Link style={{color:"#621733"}} to={"/product/"+encodeURIComponent(ids[i])}>{match.pair[i].name}</Link>
 <div>{match.pair[i].category}</div>
 <strong>{money(match.pair[i].price)}</strong>
 {match.pair[i].mrp!==null&&<div><del>{money(match.pair[i].mrp)}</del><br/>{match.pair[i].discount||"<0.01"}% {tr("తగ్గింపు","off")}</div>}
 </div>}
 </div>)}
 </div>
 {match&&<p role="status">{match.lower===null?tr("రెండింటి ధర సమానం.","Both prices are equal."):
 tr("చీర "+match.lower+" ధర "+money(match.difference)+" తక్కువ.","Saree "+match.lower+" costs "+money(match.difference)+" less.")}</p>}
 <button style={{minHeight:44,marginTop:10}} type="button" onClick={()=>setIds(["",""])}>{tr("మళ్లీ ఎంచుకోండి","Reset")}</button>
 </section>
}
