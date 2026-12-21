const kanchi=/కాంచీపురం|కంచిపురం|కాంచిపురం|kanchipuram|kancheepuram/i;
const dharma=/ధర్మవరం|dharmavaram/i;
export function namedPair(q){
 const t=String(q||"").slice(0,120);
 return kanchi.test(t)&&dharma.test(t)&&/తేడా|పోల్చ|పోలిక|compare|difference|\bvs\b/i.test(t);
}
export function pairIds(rows,q){
 if(!namedPair(q))return ["",""];
 const ids=[kanchi,dharma].map(re=>{
  const matches=rows.filter(r=>re.test(r.category+" "+r.name));
  return matches.length===1?matches[0].id:"";
 });
 return ids[0]&&ids[0]===ids[1]?["",""]:ids;
}
export function wantsComparison(query){
 if(namedPair(query))return true;
 return /^(?:పోలిక|పోల్చండి|(?:రెండు )?చీరలు పోల్చండి|compare(?: (?:two )?sarees?)?)[.!?]*$/i.test(String(query).trim());
}
function paise(n){
 if(!Number.isFinite(n)||n<=0||n>10000000)return null;
 const value=Math.round(n*100);
 return value>0&&Math.abs(value-n*100)<0.000001?value:null;
}
export function candidates(products){
 if(!Array.isArray(products))return [];
 const ids=new Set(),duplicates=new Set(),rows=[];
 for(const p of products){
  if(!p||typeof p.id!=="string"||!p.id.trim()||p.id.includes("/")||[".",".."].includes(p.id))continue;
  if(ids.has(p.id))duplicates.add(p.id);
  ids.add(p.id);
  if(p.active!==true||!Number.isSafeInteger(p.stock)||p.stock<1||
     typeof p.name!=="string"||!p.name.trim())continue;
  const price=paise(p.price),mrp=paise(p.originalPrice??p.mrp);
  if(price===null)continue;
  const higher=mrp!==null&&mrp>price;
  rows.push({id:p.id,name:p.name.trim(),price,
   category:typeof p.category==="string"&&p.category!=="Uncategorized"?p.category:"",
   mrp:higher?mrp:null,discount:higher?Math.min(99.99,Math.round((mrp-price)*10000/mrp)/100):null});
 }
 return rows.filter(p=>!duplicates.has(p.id));
}
export function compare(rows,a,b){
 if(!a||!b||a===b)return null;
 const x=rows.find(p=>p.id===a), y=rows.find(p=>p.id===b);
 if(!x||!y)return null;
 return {pair:[x,y],difference:Math.abs(x.price-y.price),
  lower:x.price===y.price?null:x.price<y.price?1:2};
}
