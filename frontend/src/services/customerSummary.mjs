import {calculateLiveCart} from "./liveCart.mjs";
export function summary(cart, products, loading, error) {
  if (error) return {state:"error"};
  if (loading) return {state:"loading"};
  if (!Array.isArray(cart) || !Array.isArray(products) ||
      cart.some(item=>!item?.id) || new Set(cart.map(item=>item.id)).size!==cart.length)
    return {state:"review"};
  if (!cart.length) return {state:"empty"};
  if (products.some(p=>!p?.id)) return {state:"review"};
  return summarizeLive(calculateLiveCart(cart,products),cart.length);
}
export function summarizeLive(live,expected) {
  if(live?.blocked!==false || !Array.isArray(live.cart) ||
     !live.cart.length || live.cart.length!==expected ||
     !Number.isFinite(live.subtotal) || live.subtotal<=0 ||
     !Number.isSafeInteger(Math.round(live.subtotal*100)) ||
     live.cart.some(p=>p?.valid!==true || !Number.isSafeInteger(p.quantity) || p.quantity<=0)) return {state:"review"};
  return {
    state:live.cart.some(p=>p.changed)?"changed":"ready",
    count:live.cart.reduce((n,p)=>n+p.quantity,0),
    subtotal:live.subtotal
  };
}
