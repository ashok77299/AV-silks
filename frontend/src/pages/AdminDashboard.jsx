import {useState} from "react";
import {useProducts} from "../context/ProductContext";
import {dashboardAccess} from "../services/dashboardAccess.mjs";
import {adminInventory} from "../services/adminInventory.mjs";

export default function AdminDashboard({
user,trustedSession,children
}){
const {products,loading,error}=useProducts();
const [search,setSearch]=useState("");
const [filter,setFilter]=useState("all");

if(dashboardAccess(user,trustedSession)!=="/admin")
return null;

const data=adminInventory(products,search,filter);

const field={
width:"100%",
padding:12,
borderRadius:10,
border:"1px solid #bea78b",
fontSize:16,
boxSizing:"border-box",
marginTop:10
};

return (
<>
<section style={{
maxWidth:1100,
margin:"20px auto",
padding:16
}}>
<div style={{
background:"linear-gradient(120deg,#123b36,#17645a)",
color:"white",
padding:20,
borderRadius:18
}}>
<small>INVENTORY MANAGEMENT</small>
<h1 style={{color:"white",margin:"8px 0"}}>
Admin Dashboard
</h1>
<div>ప్రొడక్టులు మరియు స్టాక్ నిర్వహణ</div>
</div>

{loading?<p>లోడ్ అవుతోంది...</p>:
error?<p role="alert">
స్టాక్ వివరాలు అందుబాటులో లేవు.
</p>:(
<>
<div style={{
display:"grid",
gridTemplateColumns:
"repeat(auto-fit,minmax(130px,1fr))",
gap:10,
marginTop:15
}}>
{[
["Products",data.total,"all"],
["Low Stock",data.low,"low"],
["Out of Stock",data.empty,"empty"],
["Invalid Stock",data.invalid,"invalid"]
].map(([label,value,key])=>(
<button
key={key}
type="button"
aria-pressed={filter===key}
onClick={()=>setFilter(key)}
style={{
padding:14,
background:filter===key?"#164e45":"#f0f8f5",
color:filter===key?"white":"#123b36",
border:"1px solid #b4d3ca",
borderRadius:14,
cursor:"pointer"
}}>
{label}
<div style={{fontSize:24,fontWeight:700}}>
{value}
</div>
</button>
))}
</div>

<input
type="search"
aria-label="Search inventory"
placeholder="Product పేరు లేదా SKU"
value={search}
onChange={e=>setSearch(e.target.value)}
style={field}
/>

<select
aria-label="Stock filter"
value={filter}
onChange={e=>setFilter(e.target.value)}
style={field}>
<option value="all">All Products</option>
<option value="available">Available</option>
<option value="low">Low Stock (1–5)</option>
<option value="empty">Out of Stock</option>
<option value="invalid">Invalid Stock</option>
</select>

<p aria-live="polite">
ఫలితాలు {data.rows.length}
</p>

<div style={{
maxHeight:320,
overflowY:"auto"
}}>
{data.rows.map(p=>(
<div key={p.id} style={{
padding:12,
borderBottom:"1px solid #ddd",
overflowWrap:"anywhere"
}}>
<strong>{p.name}</strong>
<div>SKU · {p.sku||"N/A"}</div>
<div>
Stock · {
Number.isSafeInteger(p.stock)&&p.stock>=0
?p.stock:"పరిశీలించాలి"
}
</div>
</div>
))}
{data.rows.length===0&&(
<p>ప్రొడక్టులు కనిపించలేదు.</p>
)}
</div>
</>
)}
</section>
{children}
</>
);
}
