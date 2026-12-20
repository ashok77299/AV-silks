export function stockStatus(n){
 return !Number.isSafeInteger(n)||n<0?"unknown":n===0?"empty":"available";
}
export function productTurn(text,id,previous=null){
 if(!id||typeof text!=="string")return null;
 const q=text.trim().toLowerCase().replace(/[?.!]+$/,"").trim();
 if(!q)return null;
 const qty=q.match(/^(రెండు|మూడు|two|three|\d{1,3})(?:\s*(?:చీరలు|చీరలకు|sarees?))?\s*(?:అయితే|అయితే ఎంత|ఎంత|ధర|cost|please)?$/);
 if(qty&&previous?.id===id&&["price","quantity"].includes(previous.kind)){
  const count=({రెండు:2,మూడు:3,two:2,three:3})[qty[1]]??Number(qty[1]);
  return {id,kind:"quantity",count};
 }
 const part=q.replace(/^(?:ఈ చీరకు|ఈ చీర|దీని|దీనికి|this saree)\s+/,"");
 if(/^(?:ధర|ధర ఎంత|ఎంత|price|how much|what is the price|how much is this saree)$/.test(part))return {id,kind:"price"};
 if(/^(?:స్టాక్|స్టాక్ ఉందా|అందుబాటులో ఉందా|stock|in stock|is it available)$/.test(part))return {id,kind:"stock"};
 if(/^(?:తగ్గింపు|తగ్గింపు ఎంత|డిస్కౌంట్|డిస్కౌంట్ ఎంత|discount|how much discount)$/.test(part))return {id,kind:"discount"};
 return null;
}
export function productReply(turn,p,locale,loading,error){
 if(!turn)return "";
 const say=(te,en)=>/^te/i.test(locale)?te:en;
 if(error)return say("వివరాలు అందుబాటులో లేవు.","Cannot load details.");
 if(loading)return say("లోడ్ అవుతోంది…","Loading…");
 if(!p||p.id!==turn.id||p.active!==true)return say("ఈ చీర అందుబాటులో లేదు.","This saree is unavailable.");
 const status=stockStatus(p.stock);
 if(status==="unknown")return say("స్టాక్ వివరాలు లేవు.","Stock unavailable.");
 if(status==="empty")return say("స్టాక్ అయిపోయింది.","Out of stock.");
 if(turn.kind==="stock")return say("స్టాక్‌లో ఉంది.","In stock.");
 const cents=n=>Number.isFinite(n)&&n>0&&n<=10000000&&Math.abs(n*100-Math.round(n*100))<1e-6?Math.round(n*100):0;
 const price=cents(p.salePrice??p.price), mrp=cents(p.originalPrice??p.mrp);
 const money=n=>(n/100).toLocaleString("en-IN",{style:"currency",currency:"INR"});
 if(!price)return say("ధరను నిర్ధారించలేకపోయాను.","Price unavailable.");
 if(turn.kind==="discount")return mrp>price?
 say("ఒక్క చీరపై ఆదా ","Saving per saree ")+money(mrp-price):
 say("ప్రత్యేక తగ్గింపు కనిపించడం లేదు.","No separate discount shown.");
 if(turn.kind==="price")return say("ఒక్క చీర ధర ","Price per saree ")+money(price);
 if(!Number.isSafeInteger(turn.count)||turn.count<1||turn.count>10)return say("1 నుంచి 10 వరకు ఎంచుకోండి.","Choose 1 to 10.");
 if(turn.count>p.stock)return say("అంత స్టాక్ లేదు.","Insufficient stock.");
 return turn.count+" × "+money(price)+" = "+money(turn.count*price)+say(" (చీరల ధర మాత్రమే)"," (items only)");
}
