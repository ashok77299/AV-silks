export function adminInventory(
products=[],search="",filter="all"
){
const q=String(search).trim().toLowerCase();

const active=products.filter(
p=>p?.active===true
);

const valid=p=>
Number.isSafeInteger(p.stock)&&p.stock>=0;

const low=p=>
valid(p)&&p.stock>0&&p.stock<=5;

const empty=p=>valid(p)&&p.stock===0;

const rows=active.filter(p=>{
const text=[
p.name,p.sku
].map(v=>String(v??""))
.join(" ").toLowerCase();

if(!text.includes(q))return false;

switch(filter){
case "all":return true;
case "low":return low(p);
case "empty":return empty(p);
case "available":return valid(p)&&p.stock>0;
case "invalid":return !valid(p);
default:return false;
}
});

return {
total:active.length,
low:active.filter(low).length,
empty:active.filter(empty).length,
invalid:active.filter(p=>!valid(p)).length,
rows
};
}
