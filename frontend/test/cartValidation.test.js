import test from "node:test";
import assert from "node:assert/strict";
import {validateCartItem} from
"../src/services/cartValidation.mjs";

const item={
id:"silk1",
quantity:2,
price:5000,
stock:10
};

const product={
id:"silk1",
active:true,
price:4500,
stock:8
};

const check=(i={},p={})=>
validateCartItem({...item,...i},{...product,...p});

test("Latest price",()=>{
assert.equal(check().price,4500);
});

test("Correct cart total",()=>{
assert.equal(check().total,9000);
});

test("Price change detected",()=>{
assert.equal(check().priceChanged,true);
});

test("Stock change detected",()=>{
assert.equal(check().stockChanged,true);
});

test("Inactive blocked",()=>{
assert.equal(check({},{active:false}).ok,false);
});

test("Zero stock blocked",()=>{
assert.equal(check({},{stock:0}).ok,false);
});

test("Excess quantity blocked",()=>{
assert.equal(check({quantity:9}).ok,false);
});

test("Negative price blocked",()=>{
assert.equal(check({},{price:-100}).ok,false);
});

test("Zero price blocked",()=>{
assert.equal(check({},{price:0}).ok,false);
});

test("Fraction quantity blocked",()=>{
assert.equal(check({quantity:1.5}).ok,false);
});

test("Different product blocked",()=>{
assert.equal(check({},{id:"other"}).ok,false);
});

test("Decimal price total",()=>{
assert.equal(check({},{price:499.99}).total,999.98);
});
