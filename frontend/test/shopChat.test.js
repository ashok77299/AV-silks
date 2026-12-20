import test from "node:test";
import assert from "node:assert/strict";
import {answer} from "../src/services/shopChat.mjs";
const p={id:"a",active:true,stock:2,name:"Dharmavaram Silk",price:4200,secret:1};
const b={...p,id:"b",price:6300};
for(const [q,ids] of [["ధర్మవరం","ab"],["పట్టు ₹5000 లోపు","a"],["silk under 5000","a"],["ధర్మవరం చూపండి","ab"],["   ",""],["₹3000 లోపు",""]]){
 test("query "+q,()=>assert.equal(answer([b,p],q).map(x=>x.id).join(""),ids))
}
for(const patch of [{active:false},{stock:0},{stock:1.5},{price:-1},{id:"../"}])
 test(JSON.stringify(patch),()=>assert.deepEqual(answer([{...p,...patch}],"silk"),[]))
test("only catalog fields",()=>assert.deepEqual(Object.keys(answer([p],"silk")[0]),["id","name","price"]))
test("different shop input",()=>{answer([p],"silk");assert.deepEqual(answer([],"silk"),[])})
