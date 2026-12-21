export function cartKey(project,brand,user){
 const uid=user?.uid;
 if(![project,brand,uid].every(v=>typeof v==="string"&&v.trim()))return null;
 return "avsilks_cart:v2:"+JSON.stringify([project,brand,uid]);
}
export function readCart(key){
 if(!key)return [];
 try{
  const items=JSON.parse(localStorage.getItem(key)??"[]");
  return Array.isArray(items)&&items.every(i=>i&&typeof i.id==="string"&&i.id.trim()
   &&Number.isSafeInteger(i.quantity)&&i.quantity>0&&i.quantity<=10)?items:[];
 }catch{return []}
}
export function saveCart(key,cart){
 if(!key)return false;
 try{
  if(cart.length)localStorage.setItem(key,JSON.stringify(cart));
  else localStorage.removeItem(key);
  return true;
 }catch{return false}
}
