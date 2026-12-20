import test from "node:test";
import assert from "node:assert/strict";
import {
  dashboardAccess
} from "../src/services/dashboardAccess.mjs";

const u = {
  uid:"customer1",
  email:"test@example.com",
  emailVerified:true
};

const s = role => ({uid:u.uid,role});

const cases = [
 ["Guest",null,null,"/login"],
 ["Customer",u,s("customer"),"/"],
 ["Admin",u,s("admin"),"/admin"],
 ["Owner",u,s("owner"),"/owner"],
 ["Unverified admin",
 {...u,emailVerified:false},s("admin"),"/login"],
 ["Unverified owner",
 {...u,emailVerified:false},s("owner"),"/login"],
 ["Missing role",u,null,"/"],
 ["Wrong UID",u,{uid:"other",role:"owner"},"/"],
 ["Unknown role",u,s("unknown"),"/"],
 ["Fake local role",{...u,role:"owner"},null,"/"],
 ["Empty UID",{...u,uid:""},s("owner"),"/login"],
 ["Empty email",{...u,email:""},s("admin"),"/login"],
 ["Staff",u,s("staff"),"/"],
 ["Vendor",u,s("vendor"),"/"],
 ["Super admin isolated",u,s("super_admin"),"/"]
];

for(const [name,user,session,expected] of cases){
  test(name,()=>{
    assert.equal(
      dashboardAccess(user,session),
      expected
    );
  });
}
