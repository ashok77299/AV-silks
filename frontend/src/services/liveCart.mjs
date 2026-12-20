
import {validateCartItem} from "./cartValidation.mjs";

export function calculateLiveCart(
savedCart,products,loading=false,error=""
){
  const cart=savedCart.map(item=>{
    const live=products.find(p=>p.id===item.id);
    const result=validateCartItem(item,live);

    return {
      ...item,
      price:result.ok?result.price:0,
      stock:live?.stock??0,
      valid:result.ok&&!loading&&!error,
      changed:result.ok&&result.priceChanged,
      reason:result.reason,
      lineTotal:result.ok?result.total:0
    };
  });

  const blocked=loading||!!error||
    cart.some(item=>!item.valid);

  const subtotal=cart.reduce(
    (sum,item)=>sum+
    (item.valid?Math.round(item.lineTotal*100):0),0
  )/100;


return {cart,blocked,subtotal};
}
