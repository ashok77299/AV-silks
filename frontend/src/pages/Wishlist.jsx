import {useLayoutEffect} from "react";
import {Link} from "react-router-dom";
import {useProducts} from "../context/ProductContext";
import {useWish} from "../context/WishContext";
import {savedItems} from "../services/wish.mjs";
import ProductCard from "../components/ProductCard";
export default function Wishlist(){
 useLayoutEffect(()=>{window.scrollTo({top:0,left:0,behavior:"instant"})},[]);
 const {products,loading,error}=useProducts();
 const {ids,state,t,toggle,busy}=useWish();
 return <main className="av-wishes">
  <h1>{t[0]} {state==="ready"&&<small>· {ids.size}</small>}</h1>
  {state==="error"?null:loading||state==="loading"?<p role="status">{t[9]}</p>:error?
   <button onClick={()=>window.location.reload()}>{t[10]}</button>:ids.size===0?
   <p>{t[7]}</p>:<div className="av-wish-grid">{savedItems(ids,products).map(({id,product})=>
    product?<ProductCard key={id} product={product}/>:<div key={id}><p>{t[11]}</p><button disabled={busy} onClick={()=>toggle(id)}>{t[2]}</button></div>
   )}</div>}
  <div className="av-wish-actions"><Link to="/">{t[8]}</Link></div>
 </main>;
}
