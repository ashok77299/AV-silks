import test from "node:test";
import assert from "node:assert/strict";
import {clean,copy,invalid} from "../src/services/customerDetails.mjs";
const ok={name:"నమూనా",mobile:"9000000000",street:"1 Test",city:"Test",district:"Demo",state:"AP",pin:"500001"};
test("name only",()=>assert.equal(invalid({name:"Demo"}),undefined));
test("complete address",()=>assert.equal(invalid(ok),undefined));
test("no extra fields",()=>assert.ok(!("role" in clean({...ok,role:"admin"}))));
test("trim",()=>assert.equal(clean({name:" Demo "}).name,"Demo"));
for(const [k,v] of Object.entries({name:" ",mobile:"123",street:"",city:"",district:"",state:"",pin:"000000",landmark:"x".repeat(101)}))
 test("invalid "+k,()=>assert.equal(invalid({...ok,[k]:v}),k));
for(const l of ["te-IN","ta","hi","en","kn"])test("fields "+l,()=>assert.equal(copy(l).filter(Boolean).length,20));
