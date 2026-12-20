import test from "node:test";
import assert from "node:assert/strict";
import {validateAddress} from
"../src/services/addressValidation.mjs";

const valid={
name:"Test Customer",
phone:"9000000000",
house:"1-20",
street:"Test Street",
city:"Somandepalli",
district:"Sri Sathya Sai",
state:"Andhra Pradesh",
pin:"515122",
landmark:""
};

const cases=[
["Valid address",{},true],
["Telugu name",{name:"పరీక్ష వినియోగదారు"},true],
["Empty name",{name:""},false],
["Numeric name",{name:"12345"},false],
["Invalid mobile",{phone:"1234567890"},false],
["Short mobile",{phone:"98765"},false],
["Empty house",{house:""},false],
["Empty street",{street:""},false],
["Empty city",{city:""},false],
["Empty district",{district:""},false],
["Empty state",{state:""},false],
["Invalid PIN",{pin:"000000"},false],
["Short PIN",{pin:"123"},false],
["Long landmark",{landmark:"A".repeat(121)},false],
["Whitespace only",{name:"   "},false]
];

for(const [name,change,expected] of cases){
test(name,()=>{
assert.equal(
validateAddress({...valid,...change}).ok,
expected
);
});
}
