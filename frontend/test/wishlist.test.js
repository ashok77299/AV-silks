import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {wishText,validId,productShare,savedItems} from "../src/services/wish.mjs";
const p={id:"a",name:"Dharmavaram Silk",price:4500,private:"SECRET"};
for(const id of ["","..",".",null,"a/b","a\nb"])test("invalid id "+JSON.stringify(id),()=>assert.equal(validId(id),false));
for(const k of ["te","en","hi","ta","kn"])test("language "+k,()=>assert.equal(wishText(k+"-IN").filter(Boolean).length,16));
test("local WhatsApp excludes loopback URL",()=>{
 const s=productShare(p,"http://127.0.0.1:4173",true);
 assert.equal(s.url,"http://127.0.0.1:4173/product/a");
 assert.equal(new URL(s.whatsapp).searchParams.get("text"),"AV Silks · Dharmavaram Silk · ₹4,500");
});
test("live link excludes session and account data",()=>{
 const s=productShare({...p,id:"x ?#&",salePrice:3500},"https://shop.example/login?uid=SECRET",false);
 assert.equal(s.url,"https://shop.example/product/x%20%3F%23%26");
 assert.ok(new URL(s.whatsapp).searchParams.get("text").endsWith(s.url));
 assert.ok(s.text.includes("3,500"));assert.ok(!JSON.stringify(s).includes("SECRET"));
});
test("no script urls",()=>assert.throws(()=>productShare(p,"javascript:alert(1)",false)));
test("wishlist uses latest stock and keeps missing ids removable",()=>{
 const items=savedItems(new Set(["a","b","a"]),[{...p,stock:0}]);
 assert.equal(items.length,2);assert.equal(items[0].product.stock,0);assert.equal(items[1].product,undefined);
});
test("private route, account remount and existing cart controls",()=>{
 const read=n=>fs.readFileSync(new URL("../src/"+n+".jsx",import.meta.url),"utf8");
 assert.ok(read("App").includes("<RequireAuth user={user}><Wishlist /></RequireAuth>"));
 assert.ok(read("App").includes('<WishProvider key={user?.uid || null}'));
 assert.ok(read("pages/Wishlist").includes("<ProductCard"));
 assert.ok(read("components/ProductCard").includes("addToCart(product)"));
});
