import test from "node:test";
import assert from "node:assert/strict";
import {shopHelp} from "../src/services/shopHelp.mjs";
import {translate} from "../src/i18n/locale.js";
for(const [q,id,path] of [
 ["help","support",null],["సహాయం","support",null],["customer care","support",null],
 ["WhatsApp","support",null],["forgot password","reset","/login"],
 ["పాస్‌వర్డ్ మర్చిపోయాను","reset","/login"],["verify my email","verify","/login"],
 ["ఈమెయిల్ ధృవీకరణ","verify","/login"],["cart help","cart","/cart"],
 ["కార్ట్","cart","/cart"],["నా ఆర్డర్లు సహాయం","orders","/orders"],
 ["login help","login","/login"],["silk care","care",null]
]){
 test(q,()=>{const r=shopHelp(q,"Shop","en");assert.equal(r.id,id);assert.equal(r.path,path)});
}
for(const locale of ["te","en"]){
 test("menu "+locale,()=>{
 const choices=shopHelp("help","Shop",locale).options;
 assert.deepEqual(choices.map(x=>shopHelp(x,"Shop",locale).id),["login","reset","verify","cart","orders","returns"]);
 });
}
test("multiple issues",()=>assert.equal(shopHelp("cart and delivery","Shop").id,"clarify"));
test("no contact invented",()=>assert.doesNotMatch(JSON.stringify(shopHelp("contact","Shop")),/@|XXXXXXXX|https:/));
test("cart labels",()=>{for(const l of ["te","hi","en","ta","kn"])assert.notEqual(translate(l,"nav.myCart"),"nav.myCart")});
