import test from "node:test";
import assert from "node:assert/strict";
import {bounded,endSession,safeCode,sessionText} from "../src/services/sessionRecovery.mjs";
import {observeAccount} from "../src/services/accountState.js";
const stalled=()=>new Promise(()=>{});
test("bounded result",async()=>assert.equal(await bounded(()=>42),42));
test("stalled request times out",async()=>assert.rejects(bounded(stalled,8),{code:"session/timeout"}));
test("failed sign-out is not success",async()=>assert.rejects(endSession({currentUser:{}},async()=>{},{}),{code:"session/active"}));
test("auth errors propagate",async()=>assert.rejects(endSession({currentUser:{}},async()=>{throw Error("offline")},{}),/offline/));
test("widget error cannot block sign-out",async()=>{
 const auth={currentUser:{}};
 const host=Object.freeze({recaptchaVerifier:{clear(){throw Error("disposed")}}});
 await endSession(auth,async a=>{a.currentUser=null},host);
 assert.equal(auth.currentUser,null);
});
test("stalled logout",async()=>assert.rejects(endSession({},stalled,{},8),{code:"session/timeout"}));
test("no private error details",()=>assert.equal(safeCode({code:"auth/user@example.com"}),"session/failed"));
for(const k of ["en","te","ta","kn","hi"])test("recovery "+k,()=>assert.equal(sessionText(k+"-IN").filter(Boolean).length,4));
function setup(){
 const u={uid:"one",email:"demo@example.com",emailVerified:true};
 u.getIdTokenResult=async()=>({claims:{sub:u.uid,email:u.email,email_verified:true}});
 return {u,auth:{currentUser:u}};
}
test("signed out while role lookup runs",async()=>{
 const {u,auth}=setup();
 let release,state;
 const o=observeAccount(auth,()=>()=>{},()=>new Promise(r=>{release=r}),s=>{state=s});
 const pending=o.sync(u);
 await new Promise(r=>setImmediate(r));
 auth.currentUser=null;
 await o.sync(null);
 release({uid:u.uid,role:"admin"});
 assert.equal(await pending,false);
 assert.equal(state.user,null);
 assert.equal(state.trustedSession,null);
 assert.equal(state.authLoading,false);
 o.stop();
});
test("refresh restores only matching role",async()=>{
 const {u,auth}=setup();
 let state;
 const o=observeAccount(auth,()=>()=>{},async()=>({uid:"different",role:"admin"}),s=>{state=s});
 await o.sync(u);
 assert.equal(state.user,u);
 assert.equal(state.trustedSession,null);
 assert.equal(state.authLoading,false);
 o.stop();
});
