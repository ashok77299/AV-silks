import {dashboardAccess} from "./dashboardAccess.mjs";
import {ownerStats} from "./ownerStats.mjs";
import {adminInventory} from "./adminInventory.mjs";

export function scopeFor(user,session,path){
 const route=dashboardAccess(user,session);
 if(route!==path)return "";
 return route==="/owner"?"owner":route==="/admin"?"admin":"";
}
const topics=[
 ["low","తక్కువ స్టాక్","Low stock",/^(low stock|తక్కువ స్టాక్|స్టాక్ తక్కువగా ఉన్నవి)$/i],
 ["empty","స్టాక్ అయిపోయినవి","Out of stock",/^(out of stock|zero stock|స్టాక్ అయిపోయినవి|స్టాక్ లేనివి)$/i],
 ["value","స్టాక్ విలువ","Stock value",/^(stock value|inventory value|స్టాక్ విలువ|మొత్తం స్టాక్ విలువ)$/i]
];
export function inventoryOptions(scope,locale){
 if(scope!=="admin"&&scope!=="owner")return [];
 return topics.slice(0,scope==="owner"?3:2).map(t=>t[locale==="te"?1:2]);
}
export function inventoryHelp(scope,q,products,locale,loading,error){
 if(scope!=="admin"&&scope!=="owner")return null;
 const id=topics.find(t=>t[3].test(String(q).trim().replace(/[?.!]+$/,"")))?.[0];
 if(!id)return null;
 const say=(a,b)=>locale==="te"?a:b;
 if(id==="value"&&scope!=="owner")return say("ఓనర్ పేజీలో మాత్రమే అందుబాటులో ఉంది.","Available on the owner page only.");
 if(error||!Array.isArray(products))return say("ప్రస్తుత సమాచారం అందుబాటులో లేదు.","Inventory unavailable.");
 if(loading)return say("లోడ్ అవుతోంది…","Loading…");
 const list=products.filter(p=>p?.active===true);
 if(!list.length)return say("యాక్టివ్ ఉత్పత్తులు లేవు.","No active products.");
 const ids=new Set(list.map(p=>p.id));
 const bad=say("వివరాలు అసంపూర్ణంగా ఉన్నాయి. స్టాక్, ధరలు తనిఖీ చేయండి.","Incomplete data. Check stock and prices.");
 if(ids.size!==list.length||list.some(p=>typeof p.id!=="string"||!p.id.trim()||!Number.isSafeInteger(p.stock)||p.stock<0))return bad;
 if(id==="value"){
   let total=0;
   for(const p of list){
     const n=p.price*100;
     if(!Number.isFinite(p.price)||p.price<=0||p.price>10000000||Math.round(n)<1||Math.abs(n-Math.round(n))>1e-6)return bad;
     total+=Math.round(n)*p.stock;
     if(!Number.isSafeInteger(total))return bad;
   }
   const stats=ownerStats(list);
   if(stats.invalid||stats.value!==total/100||!Number.isSafeInteger(stats.stock))return bad;
   return say("అమ్మకపు ధరతో యాక్టివ్ స్టాక్ విలువ","Active stock at selling price")+" · "+
    stats.value.toLocaleString("en-IN",{style:"currency",currency:"INR"})+" · "+stats.stock+say(" యూనిట్లు. ఇది అమ్మకాల ఆదాయం కాదు."," units. This is not sales revenue.");
 }
 const {rows}=adminInventory(list,"",id);
 const title=id==="low"?say("తక్కువ స్టాక్ (1–5)","Low stock (1–5)"):say("స్టాక్ అయిపోయినవి","Out of stock");
 if(rows.some(p=>typeof p.name!=="string"||!p.name.trim()))return bad;
 const lines=rows.sort((a,b)=>a.stock-b.stock).slice(0,5).map(p=>p.name+" · "+p.stock);
 if(rows.length>5)lines.push(say("మిగిలినవి ","More ")+(rows.length-5));
 return [title+" — "+rows.length,...lines].join("\n");
}
