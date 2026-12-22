import test from "node:test";
import assert from "node:assert/strict";
import {clean,copy,invalid,point,needsDetails} from "../src/services/customerDetails.mjs";
const ok={name:"నమూనా",mobile:"9000000000",street:"1 Test",city:"Test",district:"Demo",state:"AP",pin:"500001"};
test("name only",()=>assert.equal(invalid({name:"Demo"}),"mobile"));
test("complete address",()=>assert.equal(invalid(ok),undefined));
test("no extra fields",()=>assert.ok(!("role" in clean({...ok,role:"admin"}))));
test("trim",()=>assert.equal(clean({name:" Demo "}).name,"Demo"));
for(const [k,v] of Object.entries({name:" ",mobile:"123",street:"",city:"",district:"",state:"",pin:"000000",landmark:"x".repeat(101)}))
 test("invalid "+k,()=>assert.equal(invalid({...ok,[k]:v}),k));
for(const l of ["te-IN","ta","hi","en","kn"])test("fields "+l,()=>assert.equal(copy(l).filter(Boolean).length,27));
test("optional mandal and mandatory mobile",()=>{
 assert.equal(invalid({...ok,mandal:"x".repeat(81)}),"mandal");
 assert.equal(invalid({...ok,mobile:""}),"mobile");
 assert.equal(invalid({...ok,mobile:"1234567890"}),"mobile");
});
test("location rejects invalid values, rounds and drops extra fields",()=>{
 for(const v of [null,{latitude:91,longitude:0},{latitude:0,longitude:181},{latitude:NaN,longitude:3}])
   assert.equal(point(v),null);
 assert.deepEqual(point({latitude:12.34567,longitude:77.43219,extra:1}),{latitude:12.3457,longitude:77.4322});
});
test("customer routes and public routes",()=>{
 for(const path of ["/LOGIN","/profile","/cart/","/orders/123","/settings","/checkout","/wishlist"])assert.ok(needsDetails(path));
 for(const path of ["/","/products","/privacy","/provenance/demo","/admin"])assert.ok(!needsDetails(path));
});
