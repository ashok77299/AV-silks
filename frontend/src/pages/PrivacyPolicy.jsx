import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { BRAND } from "../config/branding";
import { CONTACT } from "../config/contact";
import { useLocale } from "../context/LocaleContext";
import { policyLabels, policyLanguage } from "../i18n/policyLabels.mjs";
import { profileText } from "../services/profileText.mjs";
import { policyText, pendingContact } from "../i18n/policyText.mjs";

const link = {color:"#702333", textDecoration:"underline", padding:"12px 0", fontWeight:700};
export default function PrivacyPolicy({terms = false}) {
  const {locale} = useLocale();
  const labels = policyLabels(locale);
  const {address} = profileText(locale,BRAND.name,"",CONTACT);
  const heading = useRef(null);
  const rows = policyText(locale,terms);
  useEffect(()=>{
    heading.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  },[terms]);
  return <main lang={policyLanguage(locale)} style={{background:"#fcf9f2",padding:"12px 14px 48px",minHeight:"85vh"}}>
    <article style={{maxWidth:720,margin:"auto",overflowWrap:"anywhere",lineHeight:1.65,color:"#34231f"}}>
      <nav style={{display:"flex",flexWrap:"wrap",justifyContent:"space-between",gap:8}}>
        <Link to="/" style={link}>← {labels.home}</Link>
        <Link to={terms?"/privacy":"/terms"} style={link}>{terms?labels.privacy:labels.terms}</Link>
      </nav>
      <p style={{color:"#815e21",fontWeight:700}}>{BRAND.name}</p>
      <h1 ref={heading} tabIndex={-1} style={{fontSize:"1.65rem",lineHeight:1.45,margin:"4px 0 18px"}}>{terms?labels.terms:labels.privacy}</h1>
      {!address && <p role="status" style={{padding:14,background:"#f7ecd5",borderRadius:14}}>{pendingContact(locale)}</p>}
      {rows.map(([title,body])=><section key={title} style={{padding:"14px 0",borderTop:"1px solid #e6d8c5"}}>
        <h2 style={{fontSize:"1.12rem",marginBottom:6,color:"#65212b"}}>{title}</h2>
        <p>{body}</p>
      </section>)}
      {address && <footer style={{padding:16,background:"#f7ecd5",borderRadius:14}}>
        <strong>{labels.contact}</strong><br/>
        <a style={{...link,display:"inline-block"}} href={"mailto:"+address}>{address}</a>
      </footer>}
    </article>
  </main>;
}
