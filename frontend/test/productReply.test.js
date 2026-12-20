import test from "node:test";
import assert from "node:assert/strict";
import {productReply as reply,productTurn as ask,stockStatus} from "../src/services/productReply.mjs";
const p={id:"a",active:true,price:1200.25,originalPrice:1500,stock:4};
const a=ask("ఈ చీర ధర ఎంత?","a"), b=ask("రెండు అయితే?","a",a);
for(const [q,k] of [["Price","price"],["స్టాక్ ఉందా","stock"],["తగ్గింపు","discount"],["ఈ చీర ధర ఎంత?","price"]])
 test(q,()=>assert.equal(ask(q,"a").kind,k));
test("two",()=>assert.match(reply(b,p,"te"),/2,400\.50/));
test("live price",()=>assert.match(reply(b,{...p,price:900},"en"),/1,800/));
test("saving",()=>assert.match(reply(ask("Discount","a"),p,"te"),/299\.75/));
test("product change",()=>assert.equal(ask("two","b",a),null));
test("wrong product",()=>assert.equal(reply(a,{...p,id:"b"},"en"),"This saree is unavailable."));
test("home",()=>assert.equal(ask("Price",null),null));
test("clear",()=>assert.equal(ask("","a",a),null));
test("no context",()=>assert.equal(ask("two","a"),null));
test("search unaffected",()=>assert.equal(ask("పట్టు ₹5000 లోపు","a",a),null));
test("help unaffected",()=>assert.equal(ask("login","a",a),null));
test("stock",()=>assert.equal(stockStatus(3),"available"));
test("stock limit",()=>assert.equal(reply(b,{...p,stock:1},"en"),"Insufficient stock."));
test("zero",()=>assert.match(reply(ask("0","a",a),p,"en"),/Choose/));
test("max",()=>assert.match(reply(ask("11","a",a),p,"en"),/Choose/));
for(const patch of [{active:false},{stock:0},{stock:-1},{price:NaN},{price:-1}]){
 test(JSON.stringify(patch),()=>assert.doesNotMatch(reply(b,{...p,...patch},"te"),/₹/));
}
test("loading",()=>assert.equal(reply(a,p,"en",true),"Loading…"));
test("error",()=>assert.equal(reply(a,p,"en",false,"offline"),"Cannot load details."));
