
export function discount(mrp,price){
const m=Number(mrp);
const p=Number(price);

if(!Number.isFinite(m)||
!Number.isFinite(p)||
m<=0||p<=0||p>=m)return 0;

return Math.round(((m-p)/m)*100);
}
