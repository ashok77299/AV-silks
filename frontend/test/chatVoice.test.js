import test from "node:test";
import assert from "node:assert/strict";
import {labelsFor,readLanguage,voiceSession} from "../src/services/chatVoice.mjs";
function mock(lang="te"){
 const t={};
 const runtime={SpeechRecognition:class{start(){t.mic=this}abort(){t.aborted=true}},
 SpeechSynthesisUtterance:class{constructor(text){this.text=text}},
 speechSynthesis:{speak(u){t.u=u},cancel(){t.cancel=true}}};
 t.v=voiceSession(lang,m=>t.mode=m,x=>t.text=x,runtime);
 return t;
}
for(const [l,x] of [["te","పట్టు"],["en","silk"],["hi","साड़ी"],["ta","பட்டு"],["kn","ಸೀರೆ"]]){
 test("input "+l,()=>{const t=mock(l);t.v.listen();assert.equal(t.mic.lang,l+"-IN");assert.equal(labelsFor(l).length,8)});
 test("output "+l,()=>{const t=mock(l);t.v.read(x);assert.equal(t.u.lang,l+"-IN");t.u.onend();assert.equal(t.mode,"idle")});
}
test("actual script",()=>assert.equal(readLanguage("ధర","en"),"te-IN"));
test("manual draft",()=>{const t=mock();t.v.listen();t.mic.onresult({results:[[{transcript:" silk "}]]});assert.equal(t.text,"silk");assert.equal(t.mode,"idle")});
test("bounded draft",()=>{const t=mock();t.v.listen();t.mic.onresult({results:[[{transcript:"a".repeat(200)}]]});assert.equal(t.text.length,120)});
test("late speech ignored",()=>{const t=mock();t.v.listen();const cb=t.mic.onresult;t.v.stop(true);cb({results:[[{transcript:"old"}]]});assert.equal(t.text,undefined);assert.ok(t.aborted)});
test("denied",()=>{const t=mock();t.v.listen();t.mic.onerror();assert.equal(t.mode,"error")});
test("unsupported input",()=>{let mode;voiceSession("te",v=>mode=v,()=>{},{}).listen();assert.equal(mode,"error")});
test("unsupported output",()=>{let mode;voiceSession("te",v=>mode=v,()=>{},{}).read("hello");assert.equal(mode,"error")});
test("cancel reading",()=>{const t=mock();t.v.read("test");t.cancel=false;t.v.stop();assert.ok(t.cancel);assert.equal(t.mode,"idle")});
test("no stale audio state",()=>{const t=mock();t.v.read("test");t.v.listen();t.u.onend();assert.equal(t.mode,"mic")});
test("mic stops for playback",()=>{const t=mock();t.v.listen();t.v.read("silk");assert.ok(t.aborted);assert.equal(t.mode,"audio")});
