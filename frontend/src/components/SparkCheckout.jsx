import {validateAddress} from "../services/addressValidation.mjs";
import {useState} from "react";

const fields=[
["name","పూర్తి పేరు","text",80],
["phone","మొబైల్ నంబర్","tel",10],
["house","ఇంటి నంబర్","text",60],
["street","వీధి / ప్రాంతం","text",120],
["city","గ్రామం / పట్టణం","text",80],
["district","జిల్లా","text",80],
["state","రాష్ట్రం","text",80],
["pin","PIN Code","text",6],
["landmark","Landmark (Optional)","text",120]
];

export default function SparkCheckout({
cart,subtotal,shippingCharge,grandTotal,blocked
}){
const [open,setOpen]=useState(false);
const [form,setForm]=useState({});
const [checked,setChecked]=useState(false);
const validation=validateAddress(form);


if(blocked||!cart.length)return null;

const button={
width:"100%",
minHeight:"48px",
background:"#175b45",
color:"white",
border:0,
borderRadius:"12px",
fontWeight:600,
fontSize:"16px",
cursor:"pointer"
};

if(!open)return (
<button type="button"
style={button}
onClick={()=>setOpen(true)}>
Checkout Preview
</button>
);

return (
<section style={{
padding:"16px",
border:"1px solid #d5bb85",
borderRadius:"16px",
background:"#fffdf8",
color:"#40251d",
display:"grid",
gap:"14px"
}}>

<h2>Delivery Details</h2>

<p role="status" style={{color:"#92400e"}}>
పరీక్ష కోసం మాత్రమే. నిజమైన వ్యక్తిగత వివరాలు
నమోదు చేయవద్దు.
</p>

{fields.map(([key,label,type,max])=>(
<label key={key}
style={{display:"grid",gap:"6px"}}>
<span>
{label}{key!=="landmark"?" *":""}
</span>

<input
type={type}
name={key}
maxLength={max}
autoComplete="off"
required={key!=="landmark"}
inputMode={
key==="phone"||key==="pin"
?"numeric":"text"
}
value={form[key]||""}
onChange={e=>{
const value=e.target.value;
setForm(old=>({...old,[key]:value}));
}}
style={{
width:"100%",
minHeight:"46px",
padding:"10px",
fontSize:"16px",
border:"1px solid #bea98a",
borderRadius:"8px",
boxSizing:"border-box"
}}
/>

{checked&&validation.errors[key]&&(
<small role="alert" style={{color:"#b91c1c"}}>
{validation.errors[key]}
</small>
)}
</label>
))}


<button type="button"
style={button}
onClick={()=>setChecked(true)}>
చిరునామా పరిశీలించండి
</button>

{checked&&validation.ok&&(
<p role="status" style={{color:"#156747"}}>
చిరునామా ఫార్మాట్ సరైనది
</p>
)}

<h3>Order Summary</h3>

{cart.map(item=>(
<div key={item.id}>
{item.name} × {item.quantity}
{" — "}₹{item.lineTotal.toLocaleString("en-IN")}
</div>
))}

<div>
Subtotal: ₹{subtotal.toLocaleString("en-IN")}
</div>

<div>
Delivery: {shippingCharge===0?"Free":"₹"+shippingCharge}
</div>

<strong>
Grand Total: ₹{grandTotal.toLocaleString("en-IN")}
</strong>

<button type="button"
disabled
style={{...button,opacity:0.55}}>
Place Order — Testing Only
</button>

<button type="button"
style={{...button,background:"#69412f"}}
onClick={()=>{
setForm({});setChecked(false);
setOpen(false);
}}>
Back to Cart
</button>

</section>
);
}
