import test from "node:test";
import assert from "node:assert/strict";
import {wantsComparison,candidates,compare} from "../src/services/compareSilks.mjs";
const a={name:"A",id:"a",price:4500,originalPrice:6000,active:true,stock:1};
const b={...a,name:"B",id:"b",price:5000};
const run=(p=a,q=b)=>compare(candidates([p,q]),"a","b");
for(const text of ["Compare","compare two sarees","చీరలు పోల్చండి","పోలిక"])
 test(text,()=>assert.ok(wantsComparison(text)));
test("catalog unaffected",()=>assert.equal(wantsComparison("పట్టు ₹5000 లోపు"),false));
for(const patch of [{active:false},{stock:0},{stock:1.5},{price:-1},{price:NaN},{price:1.005},{id:"../"},{name:""}])
 test(JSON.stringify(patch),()=>assert.equal(run({...a,...patch}),null));
test("same item",()=>assert.equal(compare(candidates([a]),"a","a"),null));
test("duplicate ids",()=>assert.equal(candidates([a,a]).length,0));
test("price gap",()=>assert.equal(run().difference,50000));
test("discount",()=>assert.equal(run().pair[0].discount,25));
test("invalid MRP",()=>assert.equal(run({...a,originalPrice:1}).pair[0].discount,null));
test("equal prices",()=>assert.equal(run({...a,price:5000}).lower,null));
test("price refresh",()=>assert.equal(run({...a,price:5200}).lower,2));
test("paise",()=>assert.equal(run({...a,price:4999.95}).difference,5));
test("no extra fields",()=>assert.ok(!("secret" in run({...a,secret:1}).pair[0])));
