import {useState} from "react";
import {Link} from "react-router-dom";
import {BRAND} from "../config/branding";
import {useProducts} from "../context/ProductContext";
import {useLocale} from "../context/LocaleContext";
import {answer} from "../services/shopChat.mjs";

export default function ShopChat(){
 const {products=[],loading,error}=useProducts();
 const {locale}=useLocale();
 const [q,setQ]=useState("");
 const [draft,setDraft]=useState("");
 const result=q&&!loading&&!error?answer(products,q,locale):[];
 const ask=value=>{setQ(value.trim());setDraft("")};
 const btn={padding:"10px 14px",minHeight:44,borderRadius:12,
  border:"1px solid #bf9f85",background:"#fff8ef",color:"#591431",cursor:"pointer"};
 return <details style={{maxWidth:680,margin:"16px auto",borderRadius:16,
  padding:16,border:"1px solid #dfc9b2",background:"#fffdf9",color:"#42152a"}}>
 <summary style={{cursor:"pointer",fontWeight:700,padding:8}}>{BRAND.name} · షాపింగ్ చాట్</summary>
 <p>ఏ చీర కావాలి? పేరు లేదా బడ్జెట్ చెప్పండి. వ్యక్తిగత వివరాలు ఇవ్వకండి.</p>
 <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
 {["ధర్మవరం","పట్టు","₹5000 లోపు"].map(x=>
  <button style={btn} type="button" key={x} onClick={()=>ask(x)}>{x}</button>)}
 </div>
 <div aria-live="polite" style={{overflowWrap:"anywhere"}}>
 {q&&<><p style={{textAlign:"right"}}>{q}</p>
 {loading?"చీరలు లోడ్ అవుతున్నాయి…":error?"ప్రస్తుతం వివరాలు అందుబాటులో లేవు.":
 result.length?<><b>స్టాక్‌లో ఉన్న వాటిలో నా సూచనలు</b>
 {result.map(p=><Link key={p.id} style={{display:"block",padding:"10px 0",color:"#661437"}}
 to={"/product/"+encodeURIComponent(p.id)}>{p.name} · ₹{p.price.toLocaleString("en-IN")}</Link>)}</>:
 "సరిపోలే చీరలు కనిపించలేదు. వేరే పేరు లేదా ధరతో వెతకండి."}</>}
 </div>
 <form style={{display:"flex",gap:8,marginTop:14}} onSubmit={e=>{e.preventDefault();ask(draft)}}>
 <input style={{...btn,minWidth:0,flex:1,cursor:"text",fontSize:16}} maxLength={120}
 aria-label="చీర పేరు లేదా ధర" placeholder="పట్టు ₹5000 లోపు" autoComplete="off"
 value={draft} onChange={e=>setDraft(e.target.value)}/>
 <button style={{...btn,background:"#661437",color:"white"}} disabled={!draft.trim()}>పంపండి</button>
 </form>
 {q&&<button style={btn} type="button" onClick={()=>ask("")}>చాట్ క్లియర్</button>}
 </details>
}
