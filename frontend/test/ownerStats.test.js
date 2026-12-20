import test from "node:test";
import assert from "node:assert/strict";
import {ownerStats} from "../src/services/ownerStats.mjs";

const p={active:true,stock:10,price:500};

const cases=[
["Active",[p],"active",1],
["Stock",[p],"stock",10],
["Value",[p],"value",5000],
["Empty",[],"value",0],
["Inactive",[{...p,active:false}],"active",0],
["Zero stock",[{...p,stock:0}],"empty",1],
["Low stock",[{...p,stock:5}],"low",1],
["Normal stock",[{...p,stock:6}],"low",0],
["Negative",[{...p,stock:-1}],"invalid",1],
["Invalid price",[{...p,price:0}],"invalid",1],
["Fraction stock",[{...p,stock:1.5}],"invalid",1],
["Decimal",[{...p,price:10.25}],"value",102.5],
["Multiple",[p,p],"stock",20],
["Hidden",[{...p,active:false}],"value",0],
["Missing",[null],"active",0]
];

for(const [name,data,key,expected] of cases){
test(name,()=>{
assert.equal(ownerStats(data)[key],expected);
});
}
