import test from "node:test";
import assert from "node:assert/strict";
import {shopHelp} from "../src/services/shopHelp.mjs";
import {answer} from "../src/services/shopChat.mjs";
for(const [q,id] of [["హాయ్","hi"],["పెళ్లి సలహా","wedding"],["wedding saree","wedding"],["చీర ఎలా ఉతకాలి","care"],["Silk care","care"],["రిటర్న్","returns"],["exchange","returns"],["delivery date","delivery"],["నా ఆర్డర్లు","orders"],["login","login"]]){
 test(q,()=>assert.equal(shopHelp(q,"Shop").id,id));
}
test("different brands",()=>{
 const a=shopHelp("hello","Store A"), b=shopHelp("hello","Store B");
 assert.equal(a.brand,"Store A"); assert.equal(b.brand,"Store B");
 assert.ok(!JSON.stringify(b).includes("Store A"));
});
test("no brand",()=>assert.equal(shopHelp("hello"," "),null));
test("order path",()=>assert.equal(shopHelp("my orders","Shop").path,"/orders"));
test("English",()=>assert.match(shopHelp("hello","Shop","en").message,/Welcome/));
test("Telugu input",()=>assert.match(shopHelp("నమస్తే","Shop","en").message,/స్వాగతం/));
test("unknown policy",()=>assert.doesNotMatch(shopHelp("refund in 20 days","Shop","en").message,/20/));
test("unknown query",()=>assert.equal(shopHelp("xyz","Shop"),null));
test("catalog fallback",()=>{
 const q="పట్టు ₹5000 లోపు";
 assert.equal(shopHelp(q,"Shop"),null);
 assert.equal(answer([{id:"a",active:true,name:"Silk",price:3000,stock:1}],q).length,1);
});
import {translate} from "../src/i18n/locale.js";
for(const [q,locale,ids] of [
 ["shipping care for silk","en",["care","delivery"]],
 ["return delivery","en",["delivery","returns"]],
 ["నా ఆర్డర్లు డెలివరీ","te",["delivery","orders"]]
]){
 test("clarify "+q,()=>{
 const h=shopHelp(q,"Shop",locale);
 assert.equal(h.id,"clarify");
 assert.deepEqual(h.options.map(x=>shopHelp(x,"Shop",locale).id).sort(),ids);
 });
}
test("Telugu plural orders",()=>assert.equal(shopHelp("ఆర్డర్లు చూపండి","Shop").path,"/orders"));
for(const locale of ["te","en","hi","ta","kn"]){
 test("navigation labels "+locale,()=>{
  for(const key of ["nav.myOrders","nav.loginRegister"]){
   const label=translate(locale,key);
   assert.ok(label?.trim() && label!==key);
   if(locale!=="en")assert.notEqual(label,translate("en",key));
  }
 });
}
