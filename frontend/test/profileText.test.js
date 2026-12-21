import test from "node:test";
import assert from "node:assert/strict";
import {profileText as p} from "../src/services/profileText.mjs";
for(const [lang,title] of [["te-IN","నా ప్రొఫైల్"],["en","My profile"],["hi","मेरी प्रोफ़ाइल"],["ta","என் சுயவிவரம்"],["kn","ನನ್ನ ಪ್ರೊಫೈಲ್"]])
 test("profile "+lang,()=>assert.equal(p(lang,"Shop").title,title));
test("display name",()=>assert.equal(p("en","A"," Ravi ").displayName,"Ravi"));
test("store fallback",()=>assert.equal(p("en","B"," ").displayName,"B Customer"));
test("placeholder",()=>assert.equal(p("en","A","",{phoneVerified:true,phone:"+91XXXXXXXXXX"}).number,null));
test("unconfirmed",()=>assert.equal(p("en","A","",{email:"shop@example.com"}).address,null));
test("configured contact",()=>assert.equal(p("en","A","",{emailVerified:true,email:"shop@example.com"}).address,"shop@example.com"));
