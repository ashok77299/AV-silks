import test from "node:test";
import assert from "node:assert/strict";
import {scopeFor,inventoryHelp,inventoryOptions} from "../src/services/inventoryHelp.mjs";
const u={uid:"a",email:"a@example.com",emailVerified:true};
const a={id:"1",name:"A",active:true,stock:2,price:100.25};
const owner={uid:"a",role:"owner"};
for(const [name,user,session,path,result] of [
 ["owner",u,owner,"/owner","owner"],["admin",u,{uid:"a",role:"admin"},"/admin","admin"],
 ["guest",null,owner,"/owner",""],["customer",u,{uid:"a",role:"customer"},"/admin",""],
 ["wrong uid",u,{...owner,uid:"b"},"/owner",""],["unverified",{...u,emailVerified:false},owner,"/owner",""],
 ["no session",u,null,"/owner",""],["public",u,owner,"/",""],["other page",u,owner,"/admin",""],
 ["super admin",u,{uid:"a",role:"super_admin"},"/admin",""]
])test(name,()=>assert.equal(scopeFor(user,session,path),result));
const val=(items,role="owner",loading=false,error="")=>inventoryHelp(role,"Stock value",items,"en",loading,error);
test("customer no buttons",()=>assert.deepEqual(inventoryOptions("customer","te"),[]));
test("customer no answer",()=>assert.equal(val([a],"customer"),null));
test("admin no amount",()=>assert.doesNotMatch(val([a],"admin"),/₹/));
test("value",()=>assert.match(val([a]),/200\.50/));
test("inactive omitted",()=>assert.equal(val([a,{...a,active:false}]),val([a])));
test("loading",()=>assert.equal(val([a],"owner",true),"Loading…"));
test("error",()=>assert.doesNotMatch(val([a],"owner",false,"offline"),/₹/));
for(const item of [{stock:-1},{stock:1.5},{price:NaN},{price:0},{price:0.001},{id:"1"}])
 test("incomplete "+JSON.stringify(item),()=>assert.doesNotMatch(val([a,{...a,id:"2",...item}]),/₹/));
test("zero stock",()=>assert.match(inventoryHelp("admin","Out of stock",[{...a,stock:0}],"en"),/A · 0/));
test("threshold",()=>assert.match(inventoryHelp("owner","తక్కువ స్టాక్",[{...a,stock:5}],"te"),/A · 5/));
test("catalog query",()=>assert.equal(inventoryHelp("admin","silk",[a],"en"),null));
test("limited list",()=>assert.match(inventoryHelp("admin","Low stock",Array.from({length:6},(_,i)=>({...a,id:String(i)})),"en"),/More 1/));
