import test from "node:test";
import assert from "node:assert/strict";
import {watchReviews} from "../src/services/liveReviews.mjs";
import {summary} from "../src/services/reviews.mjs";
function setup(uid=null,admin=false,keys=async()=>({docs:[]})){
 const events=[],listeners=new Map(),errors=[];
 const sdk={
  collection:(_,a,b,c)=>[a,b,c].join("/"),doc:(a,b)=>a+"/"+b,
  query:(a,b)=>a+"?"+b,where:(a,_,b)=>a+"="+b,getDocsFromServer:keys,
  onSnapshot(ref,opts,next,error){
   assert.equal(opts.includeMetadataChanges,true);
   assert.ok(!listeners.has(ref));
   listeners.set(ref,{next,error});
   return ()=>listeners.delete(ref);
  }
 };
 const stop=watchReviews({pid:"a",uid,admin,sdk},d=>events.push(d),e=>errors.push(e));
 const emit=(key,items,metadata={})=>listeners.get("products/a/"+key).next({metadata,docs:items.map((v,i)=>({id:String(i),data:()=>v})),data:()=>items[0]});
 return {events,listeners,errors,stop,emit};
}
const pub="reviews?status=approved",good={stars:1,body:"Bad colour",status:"approved"};
test("guest live publish hide restore and average",()=>{
 const x=setup();
 assert.equal(x.listeners.size,1);
 for(const [rows,value] of [[[],null],[[good],"1.0"],[[good,{...good,stars:5}],"3.0"],[[],null],[[good],"1.0"]]){
  x.emit(pub,rows);
  assert.equal(summary(x.events.at(-1).rows).average,value);
 }
 x.stop();assert.equal(x.listeners.size,0);
});
test("cache, unconfirmed writes and nonpublic rows do not publish",()=>{
 const x=setup();
 x.emit(pub,[good],{fromCache:true});x.emit(pub,[good],{hasPendingWrites:true});
 assert.equal(x.events.length,0);
 x.emit(pub,["pending","hidden","rejected"].map(status=>({...good,status})));
 assert.equal(x.events.at(-1).rows.length,0);x.stop();
});
test("admin sees reports and pending, only approved affects stars",()=>{
 const x=setup("mod",true);
 x.emit("reviews",[good,{...good,status:"pending",stars:5}]);
 x.emit("reviewReports?status=open",[{key:"0"}]);
 assert.equal(x.events.at(-1).flags.length,1);
 assert.equal(summary(x.events.at(-1).rows).average,"1.0");
 x.emit("reviewReports?status=open",[]);
 assert.equal(x.events.at(-1).flags.length,0);x.stop();
});
test("buyer sees own status changes without poll or new subscription",async()=>{
 const x=setup("buyer",false,async ref=>{assert.equal(ref,"products/a/reviewKeys?userId=buyer");return {docs:[{id:"key"}]}});
 await new Promise(resolve=>setImmediate(resolve));
 x.emit(pub,[]);x.emit("reviewReports?userId=buyer",[]);
 for(const status of [undefined,"pending","approved","hidden","approved"]){
  x.emit("reviews/key",status?[{status}]:[]);
  assert.equal(x.events.at(-1).mine[0].status,status);
 }
 assert.equal(x.listeners.size,3);x.stop();assert.equal(x.listeners.size,0);
});
test("page change cancels late callbacks and grant setup",async()=>{
 let resolve;
 const x=setup("old",false,()=>new Promise(r=>{resolve=r}));
 const late=[...x.listeners.values()][0];x.stop();x.stop();
 resolve({docs:[{id:"old"}]});await new Promise(r=>setImmediate(r));
 late.next({metadata:{},docs:[]});late.error(Error());
 assert.equal(x.listeners.size+x.errors.length+x.events.length,0);
});
test("permission error detaches all streams",()=>{
 const x=setup("admin",true);
 [...x.listeners.values()][0].error(Error("denied"));
 assert.equal(x.listeners.size,0);assert.equal(x.errors.length,1);
});
