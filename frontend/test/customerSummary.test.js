import test from "node:test";
import assert from "node:assert/strict";
import {summary} from "../src/services/customerSummary.mjs";
const p={active:true,id:"x",price:12.25,stock:4};
const c={...p,quantity:2};
for(const [name,cart,products,state,l=false,e=""] of [
 ["empty",[],[],"empty"],["loading",[c],[p],"loading",true],
 ["network",[c],[p],"error",false,"offline"],["missing",[c],[],"review"],
 ["inactive",[c],[{...p,active:false}],"review"],
 ["reduced stock",[c],[{...p,stock:1}],"review"],
 ["invalid",[null],[p],"review"],["duplicate",[c,c],[p],"review"],
 ["quantity",[{...c,quantity:-1}],[p],"review"],
 ["no partial total",[c,{...c,id:"y"}],[p],"review"]
])test(name,()=>assert.deepEqual(summary(cart,products,l,e),{state}));
test("decimal subtotal",()=>assert.deepEqual(summary([c],[p]),{state:"ready",count:2,subtotal:24.5}));
test("new price",()=>assert.deepEqual(summary([c],[{...p,price:20}]),{state:"changed",count:2,subtotal:40}));
import {summarizeLive} from "../src/services/customerSummary.mjs";
import {customerLabels} from "../src/services/customerLabels.mjs";
test("zero quantity",()=>assert.deepEqual(summary([{...c,quantity:0}],[p]),{state:"review"}));
for(const [name,subtotal] of [["undefined",undefined],["NaN",NaN],["infinite",Infinity],["zero",0]]){
 test("bad total "+name,()=>assert.deepEqual(summarizeLive({blocked:false,cart:[{valid:true,quantity:1}],subtotal},1),{state:"review"}));
}
test("empty live response",()=>assert.deepEqual(summarizeLive({blocked:false,cart:[],subtotal:5},1),{state:"review"}));
test("regional empty",()=>assert.equal(customerLabels("te-IN","empty").message,"కార్ట్ ఖాళీగా ఉంది"));
test("changed message and subtotal",()=>{
 const result=summary([c],[{...p,price:20}]);
 assert.equal(result.subtotal,40);
 assert.equal(customerLabels("TE_in",result.state).message,"ధర మారింది");
});
test("default English",()=>assert.equal(customerLabels("xx","changed").message,"Price changed"));
test("ready",()=>assert.equal(customerLabels("hi-IN","ready").message,""));
