import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {cartKey,readCart,saveCart} from "../src/services/cartAccount.mjs";
const key=(uid,p="demo",brand="Store")=>cartKey(p,brand,{uid});
const items=[{id:"b",quantity:1,price:6000}];
const data=new Map([["avsilks_cart",JSON.stringify(items)]]);
Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{
 getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)
}});
test("guest reads nothing",()=>assert.deepEqual(readCart(cartKey("demo","Store",null)),[]));
test("guest cannot save",()=>assert.equal(saveCart(null,items),false));
test("blank UID",()=>assert.equal(key(" "),null));
test("legacy not assigned",()=>assert.deepEqual(readCart(key("new")),[]));
test("logout and switch accounts",()=>{
 saveCart(key("A"),items);
 assert.deepEqual(readCart(null),[]);
 assert.deepEqual(readCart(key("B")),[]);
 assert.deepEqual(readCart(key("A")),items);
});
test("brand isolation",()=>assert.notEqual(key("A"),key("A","demo","Other")));
test("project isolation",()=>assert.notEqual(key("A"),key("A","live")));
test("clear one account",()=>{
 saveCart(key("C"),items);saveCart(key("D"),items);saveCart(key("C"),[]);
 assert.deepEqual(readCart(key("C")),[]);assert.deepEqual(readCart(key("D")),items);
});
test("invalid data",()=>{data.set(key("bad"),"oops");assert.deepEqual(readCart(key("bad")),[])});
const read=f=>readFileSync(new URL("../src/"+f+".jsx",import.meta.url),"utf8");
test("account remount",()=>assert.ok(read("App").includes("<CartProvider key={user?.uid || null} user={user}>")));
test("protected cart",()=>assert.ok(read("App").includes('<RequireAuth user={user}><Cart /></RequireAuth>')));
test("both add buttons",()=>{for(const f of ["components/ProductCard","pages/ProductDetails"])assert.match(read(f),/canUseCart[^\n]+navigate\("\/login"\)/)});
