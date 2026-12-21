import {watchReviews} from "../services/liveReviews.mjs";
import {labels,publication,transition} from "../services/moderation.mjs";
import {useEffect,useState} from "react";
import {collection,doc,onSnapshot,getDocsFromServer,getFirestore,query,where,serverTimestamp,setDoc,updateDoc} from "firebase/firestore";
import {auth} from "../firebase";
import {reviewText,summary,validReview} from "../services/reviews.mjs";

const button={padding:"11px 14px",minHeight:44,border:0,borderRadius:10,color:"white",background:"#742323",fontWeight:700};
export default function ProductReviews({pid,uid,admin,locale}){
 const m=labels(locale);
 const states={approved:m[1],hidden:m[8],pending:m[10],rejected:m[11]};
 const t=reviewText(locale);
 const [data,setData]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(false);
 const [tick,refresh]=useState(0),[stars,rate]=useState(0),[body,edit]=useState("");
 const db=getFirestore(auth.app);
 const list=collection(db,"products",pid,"reviews");
 const reports=collection(db,"products",pid,"reviewReports");
 useEffect(()=>{
  const sdk={collection,doc,query,where,getDocsFromServer,onSnapshot};
  return watchReviews({db,pid,uid,admin,sdk},setData,()=>{
   setData(null);setError(true);
  });
 },[pid,uid,admin,tick,db]);
 const {approved,average}=summary(data?.rows||[]);
 const eligible=data?.mine.find(x=>!x.status);
 const draft={stars,body:body.trim()};
 async function save(key,decision){
  if(busy||!uid||uid!==auth.currentUser?.uid)return;
  setBusy(true);setError(false);
  try{
   if(admin&&decision==="close")await updateDoc(doc(reports,key),{status:"closed"});
   else if(admin)await updateDoc(doc(list,key),transition(data.rows.find(r=>r.key===key),decision));
   else if(decision==="report")await setDoc(doc(reports,key+"_"+uid),{key,userId:uid,status:"open",createdAt:serverTimestamp()});
   else if(key===eligible?.key&&validReview(draft))await setDoc(doc(list,key),{...draft,status:publication(draft.body),createdAt:serverTimestamp()});
   else throw Error();
   if(!decision){edit("");rate(0)}
  }catch{setError(true)}finally{setBusy(false)}
 }
 const show=r=><div key={r.key} style={{padding:"12px 0",borderTop:"1px solid #eadfcd"}}>
  <strong>{r.stars} / 5 ★</strong><p dir="auto" style={{whiteSpace:"pre-wrap",margin:"8px 0"}}>{r.body}</p>
  {!admin&&uid&&!data.mine.some(x=>x.key===r.key)&&(data.flags.some(x=>x.key===r.key)?
   <small role="status">{m[3]}</small>:<button style={{...button,background:"#56504c"}} disabled={busy} onClick={()=>save(r.key,"report")}>{m[2]}</button>)}
  {admin&&<>
   {data.flags.filter(x=>x.key===r.key).map(x=><p key={x.id}>{m[3]} <button style={button} disabled={busy} onClick={()=>save(x.id,"close")}>{m[7]}</button></p>)}
   {r.status==="approved"&&<button style={button} disabled={busy} onClick={()=>save(r.key,"hidden")}>{m[4]}</button>}
   {r.status==="hidden"&&<button style={button} disabled={busy} onClick={()=>save(r.key,"approved")}>{m[5]}</button>}
   <details><summary>{m[6]}</summary>{[...(r.history||[]),r.status].map(k=>states[k]).join(" → ")}</details>
  </>}
  {admin&&r.status==="pending"&&<div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
   <button style={button} disabled={busy} onClick={()=>save(r.key,"approved")}>{t[7]}</button>
   <button style={{...button,background:"#56504c"}} disabled={busy} onClick={()=>save(r.key,"rejected")}>{t[8]}</button>
  </div>}
 </div>;
 return <section style={{background:"white",padding:20,marginTop:10,overflowWrap:"anywhere",lineHeight:1.55}}>
  <h3 style={{color:"#542222",marginBottom:12}}>{t[0]}</h3>
  {error&&<p role="alert"><button style={button} onClick={()=>{setError(false);setData(null);refresh(n=>n+1)}}>{t[10]}</button></p>}
  {!data&&!error&&<p role="status">{t[11]}</p>}
  {data&&<>
   <p aria-live="polite" aria-atomic="true">{average?<strong>★ {average} / 5 · {approved.length}</strong>:t[1]}</p>
   {admin&&data.flags.length>0&&<h4>{m[9]} · {data.flags.length}</h4>}
   {admin&&data.rows.filter(r=>data.flags.some(x=>x.key===r.key)).map(show)}
   {approved.filter(r=>!admin||!data.flags.some(x=>x.key===r.key)).map(show)}
   {admin?<>{["pending","hidden","rejected"].map(k=>{
      const group=data.rows.filter(r=>r.status===k&&!data.flags.some(x=>x.key===r.key));
      return group.length?<div key={k}><h4>{k==="pending"?t[14]:states[k]}</h4>{group.map(show)}</div>:null;
     })}</>:
    <>
     {!data.mine.length&&<small>{t[2]}</small>}
     {data.mine.filter(x=>x.status).map(x=><p key={x.key} role="status">{states[x.status]||t[9]}</p>)}
     {eligible&&<form style={{display:"grid",gap:10,marginTop:14}} onSubmit={e=>{e.preventDefault();save(eligible.key)}}>
      <strong>{t[3]}</strong>
      <div style={{display:"flex",flexWrap:"wrap",gap:4}}>{[1,2,3,4,5].map(n=>
       <button type="button" key={n} disabled={busy} aria-pressed={n===stars} aria-label={t[13]+" "+n+"/5"} onClick={()=>rate(n)}
        style={{width:44,height:44,border:"1px solid #c4b28c",borderRadius:10,color:n<=stars?"#fff":"#795429",background:n<=stars?"#822727":"#fff9ee",fontSize:22}}>{n<=stars?"★":"☆"}</button>)}</div>
      <label>{t[4]}<textarea rows={3} disabled={busy} required maxLength={400} value={body} onChange={e=>edit(e.target.value)}
       style={{display:"block",padding:10,width:"100%",boxSizing:"border-box",borderRadius:10,fontSize:16}}/></label>
      <small>{t[12]} {body.length}/400</small>
      <button style={{...button,opacity:(busy||!validReview(draft))?0.6:1}} disabled={busy||!validReview(draft)}>{m[0]}</button>
     </form>}
    </>}
  </>}
 </section>;
}
