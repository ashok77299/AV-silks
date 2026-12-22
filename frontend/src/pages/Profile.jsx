import { Link } from "react-router-dom";
import { policyLabels } from "../i18n/policyLabels.mjs";
import { FaEnvelope, FaHeadset, FaIdCard, FaPhone, FaUser } from "react-icons/fa";
import { BRAND } from "../config/branding";
import { CONTACT } from "../config/contact";
import { useLocale } from "../context/LocaleContext";
import { profileText } from "../services/profileText.mjs";

import { useEffect, useState, useRef } from "react";
import { doc, getDocFromServer, getFirestore, serverTimestamp, setDoc } from "firebase/firestore";
import { auth } from "../firebase";
import { clean, copy, invalid, keys, limits, point, requiredField } from "../services/customerDetails.mjs";
import { FaMapMarkerAlt } from "react-icons/fa";

function Profile({user,children}){
  return user?.uid ? <Account key={user.uid} user={user}>{children}</Account> : null;
}
const action={padding:"12px 18px",minHeight:46,borderRadius:12,background:"#762923",color:"white",fontWeight:700,border:0,fontSize:"1rem"};
const order = [0,1,2,3,4,8,5,6,7];

function LocationField({t,value,onChange,disabled}) {
  const [status,setStatus] = useState(0);
  const ticket = useRef(0);
  useEffect(()=>()=>{ ticket.current++; },[]);
  useEffect(()=>{ if(disabled){ ticket.current++; setStatus(0); } },[disabled]);
  function locate() {
    const current = ++ticket.current;
    setStatus(26);
    function finish(result) {
      if (current !== ticket.current) return;
      const location = point(result?.coords);
      setStatus(location ? 0 : 24);
      if (location) onChange(location);
    }
    try {
      navigator.geolocation.getCurrentPosition(finish,()=>finish(null),{timeout:10000,maximumAge:0});
    } catch { finish(null); }
  }
  return <div style={{display:"grid",gap:8}}>
    <p>{t[22]}</p>
    <button type="button" style={action} disabled={disabled || status===26} onClick={locate}>{t[21]}</button>
    <span role="status">{status ? t[status] : ""}</span>
    {value && <>
      <output dir="ltr">{value.latitude}, {value.longitude}</output>
      <button type="button" style={action} disabled={disabled}
        onClick={()=>{ticket.current++;setStatus(0);onChange(null)}}>{t[23]}</button>
    </>}
  </div>;
}

function Account({ user, children }) {
  const [saved,setSaved]=useState(null);
  const [draft,setDraft]=useState(null);
  const [phase,setPhase]=useState("load");
  const [bad,setBad]=useState("");
  const [retry,setRetry]=useState(0);
  const uid=user.uid;
  useEffect(()=>{
    let active=true;
    async function load(){
      try {
        const snap=await getDocFromServer(doc(getFirestore(auth.app),"customerProfiles",uid));
        if(!active)return;
        const raw = snap.exists() ? snap.data() : {};
        const details = clean(raw);
        if (!details.name) details.name = user.displayName?.trim() || "";
        if (!details.mobile) details.mobile = user.phoneNumber?.replace(/^\+91/,"") || "";
        details.location = point(raw.location);
        setSaved(details);
        if (invalid(details)) setDraft(details);
        setPhase("ready");
      }catch{if(active)setPhase("error")}
    }
    load();
    return ()=>{active=false};
  },[uid,retry,user.displayName,user.phoneNumber]);
  async function save(e){
    e.preventDefault();
    if(phase==="busy")return;
    const data=clean(draft);
    if (point(draft.location)) data.location = point(draft.location);
    const field=invalid(data);
    setBad(field||"");
    if(field){e.currentTarget.elements.namedItem(field)?.focus();return}
    setPhase("busy");
    try{
      if(auth.currentUser?.uid!==uid)throw Error();
      await setDoc(doc(getFirestore(auth.app),"customerProfiles",uid),{...data,updatedAt:serverTimestamp()});
      setSaved(data);setDraft(null);setPhase("done");
    }catch{setPhase("failed")}
  }
  const { locale } = useLocale();
  const t=copy(locale);
  const busy=phase==="busy";
  const incomplete = saved && invalid(saved);
  if (children && saved && !incomplete && !draft) return children;
  const text = profileText(locale, BRAND.name, saved?.name || user?.displayName, CONTACT);
  return (
    <main style={{ minHeight: "100vh", padding: "24px 0 64px", background: "var(--color-cream-50)" }}>
      <div className="container" style={{ maxWidth: 760 }}>
        <header style={{ textAlign: "center", marginBottom: 22 }}>
          <p className="section__eyebrow">{text.account}</p>
          <h1 style={{ marginBottom: 8 }}>{incomplete ? t[25] : text.title}</h1>
          <p style={{ color: "var(--color-text-secondary)" }}>{text.description}</p>
        </header>
        <section className="card" style={{ padding: 16, display: "grid", gap: 14, overflowWrap:"anywhere" }}>
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            <div style={{ display:"grid", placeItems:"center", flex:"0 0 58px", height:58, borderRadius:"50%", background:"var(--color-gold-100)", color:"var(--color-wine-800)" }}>
              <FaUser size={24} />
            </div>
            <h2 dir="auto" style={{ margin:0, fontSize:"1.3rem" }}><bdi>{text.displayName}</bdi></h2>
          </div>
          {phase==="load" && <p role="status">{t[13]}</p>}
          {phase==="error" && <><p role="alert">{t[14]}</p><button style={action} onClick={()=>{setPhase("load");setRetry(n=>n+1)}}>{t[15]}</button></>}
          {saved && !draft && <>
            <ProfileRow icon={<FaPhone />} label={text.phone} value={saved.mobile?"+91 "+saved.mobile:t[9]} />
            <ProfileRow icon={<FaMapMarkerAlt />} label={t[8]} value={order.slice(2).map(i=>saved[keys[i]]).filter(Boolean).join(", ")||t[9]} />
            {phase==="done" && <span role="status">{t[17]}</span>}
            <button style={action} onClick={()=>{setPhase("ready");setDraft(saved)}}>{t[10]}</button>
          </>}
          {draft && <form onSubmit={save} style={{display:"grid",gap:14,minWidth:0}}>
            <p>{t[19]}</p>
            <div style={{display:"flex",flexWrap:"wrap",gap:"4px 16px",justifyContent:"center"}}>
              {["privacy","terms"].map(key=><Link key={key} to={"/"+key} target="_blank" rel="noopener noreferrer"
                style={{color:"#702333",padding:"12px 0",textDecoration:"underline"}}>{policyLabels(locale)[key]}</Link>)}
            </div>
            {order.map(i=>{
              const k=keys[i], label=t[i===8?20:i];
              return <div key={k}>
              {i===2 && <h3>{t[8]}</h3>}
              <label>{label}{requiredField(k)?" *":""}
                <input name={k} required={requiredField(k)} maxLength={limits[i]} disabled={busy}
                  autoComplete={["name","tel-national","address-line1","address-line2","address-level2","off","address-level1","postal-code","off"][i]}
                  inputMode={i===1||i===7?"numeric":"text"} value={draft[k]} aria-invalid={bad===k}
                  onChange={e=>{setDraft({...draft,[k]:e.target.value});setBad("");setPhase("ready")}}
                  style={{width:"100%",minWidth:0,boxSizing:"border-box",padding:12,fontSize:16,border:"1px solid #ad9b88",borderRadius:10,marginTop:5}} />
              </label>
              {bad===k && <p role="alert">{t[18]} · {label}</p>}
            </div>})}
            <LocationField t={t} value={draft.location} disabled={busy}
              onChange={location=>setDraft(prev=>prev && {...prev,location})} />
            {phase==="failed" && <p role="alert">{t[16]}</p>}
            <button style={action} disabled={busy}>{busy?t[11]+"…":t[11]}</button>
            {!incomplete && <button type="button" disabled={busy} style={{...action,background:"#f8efdd",color:"#532222"}} onClick={()=>{setBad("");setDraft(null);setPhase("ready")}}>{t[12]}</button>}
          </form>}
          {user?.email && <ProfileRow icon={<FaEnvelope />} label={text.email} value={user.email} />}
          {user?.uid && <ProfileRow icon={<FaIdCard />} label={text.id} value={user.uid} />}
          {text.number && <ProfileRow icon={<FaHeadset />} label={text.supportPhone} value={text.number} />}
          {text.address && <ProfileRow icon={<FaEnvelope />} label={text.supportEmail} value={text.address} />}
        </section>
      </div>
    </main>
  );
}

function ProfileRow({
  icon,
  label,
  value
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "14px",
        padding: "15px",
        border:
          "1px solid var(--color-border-light)",
        borderRadius: "var(--radius-sm)",
        background: "#fff"
      }}
    >
      <span
        style={{
          color: "var(--color-wine-800)",
          fontSize: "18px",
          marginTop: "2px"
        }}
      >
        {icon}
      </span>

      <div>
        <small
          style={{
            display: "block",
            marginBottom: "4px",
            color: "var(--color-text-secondary)"
          }}
        >
          {label}
        </small>

        <strong
          style={{
            wordBreak: "break-word"
          }}
        >
          {value}
        </strong>
      </div>
    </div>
  );
}

export default Profile;
