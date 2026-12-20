
export function toPrice(m,d){
if(!/^\d+(\.\d{1,2})?$/.test(String(d)))return "";
const a=Math.round(Number(m)*100);
const b=Math.round(Number(d)*100);
if(!Number.isSafeInteger(a)||a<=0||
a>1000000000||b<0||b>=10000)return "";
const p=Math.round(a*(10000-b)/10000);
return p>0?String(p/100):"";
}

export function toDiscount(m,p){
m=Math.round(Number(m)*100);
p=Math.round(Number(p)*100);
if(!Number.isFinite(m)||!Number.isFinite(p)||
m<=0||p<=0||p>m)return "";
return String(Math.round((m-p)*10000/m)/100);
}
