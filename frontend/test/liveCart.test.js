import test from "node:test";
import assert from "node:assert/strict";
import {calculateLiveCart} from
"../src/services/liveCart.mjs";

const item={
id:"silk1",
price:5000,
quantity:2,
stock:10
};

const product={
id:"silk1",
active:true,
price:4500,
stock:8
};

function run(i={},p={}){
return calculateLiveCart(
[{...item,...i}],
[{...product,...p}]
);
}

test("01 Active accepted",()=>{
assert.equal(run().blocked,false);
});

test("02 Inactive blocked",()=>{
assert.equal(run({},{active:false}).blocked,true);
});

test("03 Missing product blocked",()=>{
assert.equal(
calculateLiveCart([item],[]).blocked,true
);
});

test("04 Zero stock blocked",()=>{
assert.equal(run({},{stock:0}).blocked,true);
});

test("05 Reduced stock blocked",()=>{
assert.equal(run({},{stock:1}).blocked,true);
});

test("06 Lower price applied",()=>{
assert.equal(run().subtotal,9000);
});

test("07 Higher price applied",()=>{
assert.equal(run({},{price:6000}).subtotal,12000);
});

test("08 Invalid quantity blocked",()=>{
assert.equal(run({quantity:-1}).blocked,true);
});

test("09 Fraction quantity blocked",()=>{
assert.equal(run({quantity:1.5}).blocked,true);
});

test("10 Loading blocks checkout",()=>{
assert.equal(
calculateLiveCart([item],[product],true).blocked,true
);
});

test("11 Network error blocks checkout",()=>{
assert.equal(
calculateLiveCart([item],[product],false,"ERROR").blocked,
true);
});

test("12 Inactive excluded from total",()=>{
assert.equal(run({},{active:false}).subtotal,0);
});

test("13 Mixed cart protection",()=>{
const result=calculateLiveCart(
[item,{...item,id:"silk2"}],
[product,{...product,id:"silk2",active:false}]
);
assert.equal(result.subtotal,9000);
assert.equal(result.blocked,true);
});

test("14 Decimal total correct",()=>{
assert.equal(
run({quantity:3},{price:99.99}).subtotal,299.97
);
});

test("15 Reactivation recalculates total",()=>{
const off=run({},{active:false});
const on=run({},{active:true});
assert.equal(off.subtotal,0);
assert.equal(on.subtotal,9000);
});
