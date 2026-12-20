import {Link} from "react-router-dom";
import {useLocale} from "../context/LocaleContext";
import {useProducts} from "../context/ProductContext";
import {useCart} from "../context/CartContext";
import {BRAND} from "../config/branding";
import {summary} from "../services/customerSummary.mjs";
import {customerLabels} from "../services/customerLabels.mjs";
export default function CustomerDashboard(){
 const {locale,t}=useLocale();
 const {cart}=useCart();
 const {products,loading,error}=useProducts();
 const s=summary(cart,products,loading,error);
 const {title,message}=customerLabels(locale,s.state);
 return <section style={{marginBottom:22,padding:18,borderRadius:18,background:"#51122e",color:"#fff"}}>
 <strong style={{color:"#f9dfa0"}}>{BRAND.name} · {title}</strong>
 <div role="status" style={{margin:"12px 0"}}>
 {message && <div>{message}</div>}
 {s.subtotal!==undefined && <b style={{fontSize:22}}>{s.count} · {s.subtotal.toLocaleString("en-IN",{style:"currency",currency:"INR"})}</b>}
 </div>
 <nav aria-label={t("nav.myProfile")} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(125px,1fr))",gap:10}}>
 {[["collection","/products"],["myCart","/cart"],["myOrders","/orders"],["settings","/settings"]].map(([key,url])=>
 <Link key={url} to={url} style={{padding:12,borderRadius:10,background:"#fff9eb",color:"#51122e",textAlign:"center",fontWeight:600}}>{t("nav."+key)}</Link>)}
 </nav></section>;
}
