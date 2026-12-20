import test from "node:test";
import assert from "node:assert/strict";
import {observeAccount} from "../src/services/accountState.js";
import {fetchTrustedAuthSession} from "../src/services/authSession.js";
import {dashboardAccess} from "../src/services/dashboardAccess.mjs";

function account(uid="a",claims={}) {
  const email=uid+"@example.com";
  return {uid,email,emailVerified:true,getIdToken:async()=>"test-only",
    getIdTokenResult:async()=>({claims:{sub:uid,email,email_verified:true,...claims}})};
}
function harness(role="owner") {
  const auth={currentUser:null};
  let state, stopped=false;
  const mock={readOwnRole:async()=>role,
    fetchImpl:async()=>({ok:true,status:200,headers:{get:()=>"text/html"},
      json:async()=>{throw new SyntaxError("SPA")}})};
  const obs=observeAccount(auth,()=>()=>{stopped=true},
    user=>fetchTrustedAuthSession(user,mock),s=>{state=s});
  return {mock,obs,login(user){auth.currentUser=user;return obs.sync(user)},
    state:()=>state,stopped:()=>stopped,
    route:()=>dashboardAccess(state.user,state.trustedSession)};
}
for (const [role,path] of [["customer","/"],["admin","/admin"],["owner","/owner"],["super_admin","/"],["staff","/"]]){
  test("Spark role "+role,async()=>{
    const h=harness(role);
    await h.login(account());
    assert.equal(h.state().trustedSession.role,role);
    assert.equal(h.route(),path);
  });
}
for(const [name,user] of [
  ["guest",null],["unverified",{...account(),emailVerified:false}],
  ["phone only",{uid:"b",phoneNumber:"demo"}],
  ["token email unverified",account("a",{email_verified:false})],
  ["wrong subject",account("a",{sub:"other"})],
  ["wrong email",account("a",{email:"other@example.com"})]
]) test(name,async()=>{
  const h=harness();
  await h.login(user);
  assert.equal(h.state().user,null);
  assert.equal(h.state().trustedSession,null);
  assert.equal(h.route(),"/login");
});
test("role lookup failure clears previous owner",async()=>{
  const h=harness(), u=account();
  await h.login(u);
  assert.equal(h.route(),"/owner");
  h.mock.readOwnRole=async()=>{throw Error("offline")};
  await h.login(u);
  assert.equal(h.state().trustedSession,null);
  assert.equal(h.route(),"/");
});
test("wrong session UID gives no admin access",async()=>{
  const h=harness();
  h.mock.fetchImpl=async()=>({ok:true,json:async()=>({success:true,data:{uid:"b",role:"admin"}})});
  await h.login(account());
  assert.equal(h.state().trustedSession,null);
  assert.equal(h.route(),"/");
});
test("sign out clears admin",async()=>{
  const h=harness("admin");
  await h.login(account());
  assert.equal(h.route(),"/admin");
  await h.login(null);
  assert.equal(h.state().trustedSession,null);
  assert.equal(h.route(),"/login");
});
test("late owner response cannot replace customer",async()=>{
  const h=harness();
  let start,finish;
  const entered=new Promise(r=>{start=r});
  const pending=new Promise(r=>{finish=r});
  h.mock.readOwnRole=async uid=>{if(uid==="a"){start();return pending}return "customer"};
  const old=h.login(account());
  await entered;
  await h.login(account("b"));
  finish("owner");
  assert.equal(await old,false);
  assert.equal(h.state().trustedSession.uid,"b");
  assert.equal(h.state().trustedSession.role,"customer");
  assert.equal(h.route(),"/");
});
test("stopped observer ignores login",async()=>{
  const h=harness();
  h.obs.stop();
  assert.equal(h.stopped(),true);
  assert.equal(await h.login(account()),false);
  assert.equal(h.state(),undefined);
});
