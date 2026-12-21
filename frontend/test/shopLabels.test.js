import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {shopLabels,readDrawerName} from "../src/services/shopLabels.mjs";
const source=f=>readFileSync(new URL("../src/"+f+".jsx",import.meta.url),"utf8");
for(const [lang,off] of Object.entries({en:"OFF",te:"తగ్గింపు",hi:"छूट",ta:"தள்ளுபடி",kn:"ರಿಯಾಯಿತಿ"})){
 const words=shopLabels(lang+"-IN");
 test(lang+" discount",()=>assert.equal(words.off,off));
 test(lang+" stock and cart",()=>{
  assert.ok(words.low(4).includes("4"));
  for(const k of ["available","empty","add","added","buy","fresh","free"]){
    assert.ok(words[k]);
    if(lang!=="en")assert.notEqual(words[k],shopLabels("en")[k]);
  }
 });
}
test("locale fallback",()=>assert.equal(shopLabels("other").add,"Add to Cart"));
test("signed out skips read",async()=>{let calls=0;assert.equal(await readDrawerName(null,()=>calls++),"");assert.equal(calls,0)});
test("account names",async()=>{for(const id of ["A","B"])assert.equal(await readDrawerName(id,async k=>" "+k),id)});
test("missing profile",async()=>assert.equal(await readDrawerName("A",async()=>undefined),""));
test("offline",async()=>assert.equal(await readDrawerName("A",async()=>{throw Error()}),""));
test("single profile heading",()=>{const p=source("pages/Profile");assert.match(p,/text.displayName/);assert.doesNotMatch(p,/value=\{saved.name/);assert.match(p,/setDraft\(saved\)/)});
test("drawer keyed and wrapped",()=>{const n=source("components/Navbar");assert.ok(n.includes("key={user.uid}"));assert.ok(n.includes('whiteSpace:"normal"'));assert.ok(n.includes("if(active && auth.currentUser?.uid===uid)"))});
test("shop pages",()=>{for(const f of ["components/ProductCard","pages/ProductDetails"]){const p=source(f);assert.match(p,/words\.add/);assert.match(p,/words\.off/);assert.match(p,/words\.low/);assert.match(p,/canUseCart[^\n]+navigate\("\/login"\)/)}});
