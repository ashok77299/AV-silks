import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {purchaseState,details,money} from "../src/services/productState.mjs";
const p={id:"a",price:4500,stock:4,active:true};
for(const [key,stock] of Object.entries({zero:0,missing:undefined,negative:-1,nil:null,fraction:1.5,nan:NaN,infinite:Infinity,string:"4"}))
 test("block "+key,()=>assert.notEqual(purchaseState({...p,stock}),"available"));
test("valid item",()=>assert.equal(purchaseState(p),"available"));
test("last unit",()=>assert.equal(purchaseState({...p,stock:1}),"available"));
test("loading",()=>assert.equal(purchaseState(p,true),"unknown"));
test("offline",()=>assert.equal(purchaseState(p,false,"error"),"unknown"));
test("removed",()=>assert.equal(purchaseState(null),"unknown"));
test("inactive",()=>assert.equal(purchaseState({...p,active:false}),"unknown"));
test("invalid price",()=>assert.equal(purchaseState({...p,price:0}),"noPrice"));
test("sale price",()=>assert.equal(purchaseState({...p,salePrice:-1}),"noPrice"));
test("rupees",()=>assert.equal(money(3000),"₹3,000"));
test("lakh",()=>assert.equal(money(123456.75),"₹1,23,456.75"));
for(const l of ["en","te","hi","ta","kn"])test("localized "+l,()=>{
 const data=details(l+"-IN",{descriptions:{[l]:"demo"},description:"other"});
 assert.equal(data.description,"demo");assert.ok(data.title&&data.cart&&data.about);
});
test("stored description",()=>assert.equal(details("te",{description:"చీర"}).description,"చీర"));
const s=readFileSync(new URL("../src/pages/ProductDetails.jsx",import.meta.url),"utf8");
test("guard both actions",()=>{assert.equal(s.match(/disabled=\{blocked\}/g)?.length,2);assert.equal(s.match(/if\(blocked\)return/g)?.length,2)});
test("no fabricated reviews",()=>assert.doesNotMatch(s,/124 Reviews|FaStar|100% Original/));
test("Spark view cart",()=>assert.ok(s.includes("FEATURES.checkout?words.buy:labels.cart")));
