import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {imageLabel,cardSource} from "../src/services/mobileText.mjs";
const read=f=>readFileSync(new URL("../src/components/"+f,import.meta.url),"utf8");
for(const [locale,word] of Object.entries({te:"ఫోటో",en:"Image",ta:"படம்",hi:"फ़ोटो",kn:"ಚಿತ್ರ"}))
 test("photo label "+locale,()=>assert.ok(imageLabel(locale+"-IN").includes(word)));
test("fallback language",()=>assert.equal(imageLabel("invalid"),imageLabel("en")));
test("no photo",()=>assert.equal(cardSource({image:" "}),""));
test("alternate photo",()=>assert.equal(cardSource({image:" ",imageUrl:" /demo.jpg "}),"/demo.jpg"));
test("preferred photo",()=>assert.equal(cardSource({image:"a",imageUrl:"b"}),"a"));
test("failed photo and language change",()=>{
 const s=read("ProductCard.jsx");
 assert.match(s,/onError=\{\(\)=>setFailed\(true\)\}/);
 assert.match(s,/CardPhoto key=\{photo\}.*locale=\{locale\}/);
 assert.doesNotMatch(s,/Product image coming soon/);
});
test("separate action column",()=>assert.match(read("ProductCard.css"),/grid-template-columns: minmax\(0,1fr\) 40px/));
test("accessible search",()=>{
 const s=read("SearchAI.jsx");
 for(const key of ["search.placeholder","search.aria","search.voiceAria","av-search-field"])assert.ok(s.includes(key));
});
