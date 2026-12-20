import test from "node:test";
import assert from "node:assert/strict";
import {adminInventory} from "../src/services/adminInventory.mjs";

const p={
id:"1",
name:"Kanchi Silk",
sku:"AV101",
active:true,
stock:10
};

const rows=[
p,
{...p,id:"2",name:"ధర్మవరం",sku:"AV102",stock:3},
{...p,id:"3",name:"Red Silk",sku:"AV103",stock:0},
{...p,id:"4",active:false},
{...p,id:"5",name:"Blue",sku:"AV105",stock:-1}
];

const cases=[
["Active","","all",4],
["Low","","low",1],
["Empty","","empty",1],
["Available","","available",2],
["Invalid","","invalid",1],
["Name","Kanchi","all",1],
["Telugu","ధర్మవరం","all",1],
["SKU","AV102","all",1],
["Lowercase","av103","all",1],
["Whitespace"," AV101 ","all",1],
["Missing","xyz","all",0],
["Unknown filter","","unknown",0],
["Combined","AV102","low",1],
["Wrong filter","AV101","empty",0],
["Silk","silk","all",2]
];

for(const [name,q,f,count] of cases){
test(name,()=>{
assert.equal(adminInventory(rows,q,f).rows.length,count);
});
}

test("Empty inventory",()=>{
assert.equal(adminInventory().total,0);
});

test("Inactive hidden",()=>{
assert.equal(adminInventory(
[{...p,active:false}]
).total,0);
});

test("Fraction stock",()=>{
assert.equal(adminInventory(
[{...p,stock:1.5}]
).invalid,1);
});

test("Stock five",()=>{
assert.equal(adminInventory(
[{...p,stock:5}]
).low,1);
});

test("Stock six",()=>{
assert.equal(adminInventory(
[{...p,stock:6}]
).low,0);
});
