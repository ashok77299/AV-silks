export function ownerStats(products=[]){
const result={
active:0,
stock:0,
low:0,
empty:0,
value:0,
invalid:0
};

let paise=0;

for(const p of products){
if(p?.active!==true)continue;

result.active++;

const s=p.stock;
const price=p.price;

if(!Number.isSafeInteger(s)||s<0){
result.invalid++;
continue;
}

result.stock+=s;

if(s===0)result.empty++;
else if(s<=5)result.low++;

if(!Number.isFinite(price)||price<=0){
result.invalid++;
continue;
}

paise+=Math.round(price*100)*s;
}

result.value=paise/100;
return result;
}
