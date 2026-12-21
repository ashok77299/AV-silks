import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {personalOrders as get,orderLabels} from "../src/services/personalOrders.mjs";
const read=f=>readFileSync(new URL("../src/"+f+".jsx",import.meta.url),"utf8");
const rows=[{id:"1",userId:"a"},{id:"2",userId:"b"},null];
test("profile excludes dashboard and order list",()=>assert.doesNotMatch(read("pages/Profile"),/CustomerDashboard|useOrders|MyOrders|useCart/));
test("separate private routes",()=>{
 const app=read("App");
 for(const [p,c] of [["profile","Profile"],["orders","MyOrders"]]){
 assert.ok(app.includes('path="/'+p+'" element={<RequireAuth user={user}><'+c+' user={user} />'));
 assert.ok(read("components/Navbar").includes('to="/'+p+'"'));
 }
});
test("orders only",()=>assert.doesNotMatch(read("pages/MyOrders"),/CustomerDashboard|ProfileRow|function Profile/));
test("own orders",()=>assert.deepEqual(get(rows,"a").rows,[rows[0]]));
test("account switch",()=>assert.deepEqual(get(rows,"b").rows,[rows[1]]));
test("empty",()=>assert.equal(get(rows,"c").state,"empty"));
test("loading",()=>assert.deepEqual(get(rows,"a",true),{state:"loading",rows:[]}));
test("failure",()=>assert.deepEqual(get(rows,"a",false,"offline"),{state:"error",rows:[]}));
test("guest",()=>assert.deepEqual(get(rows,null).rows,[]));
test("language",()=>assert.equal(orderLabels("te-IN")[1],"నా ఆర్డర్లు"));
