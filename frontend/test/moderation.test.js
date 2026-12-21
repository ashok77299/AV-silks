import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {summary} from "../src/services/reviews.mjs";
import {pattern,publication,transition,labels} from "../src/services/moderation.mjs";
for(const body of ["Colour was different.","చీర రంగు నచ్చలేదు","Bad quality","★★★★★","பிடிக்கவில்லை","बहुत खराब","ಚೆನ್ನಾಗಿಲ್ಲ","Good","Not worth ₹4,500"])
 test("ordinary feedback "+body,()=>assert.equal(publication(body),"approved"));
for(const body of ["HI\nHTTPS://demo.example","Hi a@b.com","Visit DEMO.IN","call +91 90000 00000","౯౦౦౦౦౦౦౦౦౦","Click HERE","spam spam","fuck","hi\nwww.test.co\nbye","Telegram"])
 test("hold "+body,()=>assert.equal(publication(body),"pending"));
for(const code of ["en","te","kn","ta","hi"])test("actions "+code,()=>assert.equal(labels(code+"-IN").filter(Boolean).length,12));
test("same checks in firestore",()=>assert.ok(readFileSync(new URL("../firestore.rules",import.meta.url),"utf8").includes(pattern)));
test("one star counts and history survives",()=>{
 const r={body:"Not good",stars:1,status:publication("Not good")};
 assert.equal(summary([r]).average,"1.0");
 const hidden={...r,...transition(r,"hidden")};
 assert.equal(summary([hidden]).average,null);
 const restored={...hidden,...transition(hidden,"approved")};
 assert.deepEqual(restored.history,["approved","hidden"]);
 assert.equal(summary([restored]).average,"1.0");
});
