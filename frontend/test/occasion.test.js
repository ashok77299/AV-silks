import test from "node:test";
import assert from "node:assert/strict";
import {occasion} from "../src/services/occasion.mjs";
const a={id:"a",name:"Bridal Silk",price:5000,stock:2,active:true};
const b={...a,id:"b",name:"Festival Cotton",price:2000};
const c={...a,id:"c",name:"పెళ్లి పట్టు",price:3500};
const pick=(q,items=[a,b,c])=>occasion(items,q).rows.map(p=>p.id).join("");
for(const [q,ids] of [["పెళ్లి సలహా","ca"],["పెళ్లికి ₹5000 లోపు పట్టు","ca"],["పండుగ","b"],["festival cotton","b"],["wedding under 4k","c"],["wedding under 1000",""],["పెళ్లి 4000 నుంచి 6000 వరకు","a"],["పెళ్లి ₹5000",""],["festival wedding",""],["పెళ్లి ₹0 లోపు",""]])
 test(q,()=>assert.equal(pick(q),ids));
for(const patch of [{active:false},{stock:0},{stock:1.5},{price:NaN},{price:-1},{id:".."}])
 test(JSON.stringify(patch),()=>assert.equal(pick("wedding",[{...a,...patch}]),""));
test("other options labelled",()=>assert.match(occasion([b],"wedding","en").message,/Other options/));
test("no help override",()=>assert.equal(occasion([a],"wedding","en","clarify"),null));
test("normal query",()=>assert.equal(occasion([a],"silk"),null));
test("limited",()=>assert.equal(occasion(Array.from({length:6},(_,i)=>({...a,id:String(i)})),"wedding").rows.length,4));
test("public fields",()=>assert.deepEqual(Object.keys(occasion([a],"wedding").rows[0]),["id","name","price"]));
