import {useProducts} from "../context/ProductContext";
import {ownerStats} from "../services/ownerStats.mjs";
import {dashboardAccess} from "../services/dashboardAccess.mjs";

export default function OwnerDashboard({
user,trustedSession,children
}){
const {products,loading,error}=useProducts();

if(dashboardAccess(user,trustedSession)!=="/owner")
return null;

const s=ownerStats(products);

const money=new Intl.NumberFormat("en-IN",{
style:"currency",currency:"INR"
});

const cards=[
["Active Products",s.active],
["Total Stock",s.stock],
["Low Stock (1–5)",s.low],
["Out of Stock",s.empty],
["Stock Value",money.format(s.value)]
];

return (
<>
<section style={{
maxWidth:1100,
margin:"20px auto",
padding:16
}}>
<div style={{
background:"linear-gradient(120deg,#451126,#821d43)",
color:"#fff",
borderRadius:18,
padding:22
}}>
<small>OWNER CONTROL PANEL</small>
<h1 style={{margin:"8px 0",color:"#fff"}}>
Owner Dashboard
</h1>
<div>ఉత్పత్తులు మరియు స్టాక్ వివరాలు</div>
</div>

{loading?(
<p>వివరాలు లోడ్ అవుతున్నాయి...</p>
):error?(
<p role="alert">
ప్రస్తుత వివరాలు అందుబాటులో లేవు.
</p>
):(
<>
<div style={{
display:"grid",
gridTemplateColumns:
"repeat(auto-fit,minmax(140px,1fr))",
gap:12,
marginTop:16
}}>
{cards.map(([label,value])=>(
<article key={label} style={{
background:"#fffaf1",
border:"1px solid #e5d5bd",
borderRadius:16,
padding:16,
color:"#53172d",
overflowWrap:"anywhere"
}}>
<small>{label}</small>
<div style={{
fontWeight:700,
fontSize:21,
marginTop:8
}}>
{value}
</div>
</article>
))}
</div>

<p style={{fontSize:13}}>
అందుబాటులో ఉన్న Active Products ఆధారంగా
అమ్మకపు ధరతో లెక్కించిన స్టాక్ విలువ.
</p>

{s.invalid>0&&(
<p role="alert">
{ s.invalid } ప్రొడక్టుల వివరాలు
సరిగా లేవు. లెక్కలు అసంపూర్ణంగా ఉండవచ్చు.
</p>
)}
</>
)}
</section>
{children}
</>
);
}
