import test from "node:test";
import assert from "node:assert/strict";
import {policyLabels} from "../src/i18n/policyLabels.mjs";
import {policyText,pendingContact} from "../src/i18n/policyText.mjs";
for(const lang of ["en","te","hi","kn","ta"]) {
  test("policy and terms "+lang,()=>{
    const id=lang+"-IN";
    assert.deepEqual(policyLabels(id),policyLabels(lang));
    const privacy=policyText(id), terms=policyText(id,true);
    assert.equal(privacy.length,5);
    assert.equal(terms.length,4);
    assert.match(terms[1][1],/Processing/);
    assert.match(privacy[2][1],/Firebase/);
    for(const value of [...Object.values(policyLabels(id)),pendingContact(id),...privacy.flat(),...terms.flat()]){
      assert.ok(value.trim());
      assert.doesNotMatch(value,/@|4-digit/i);
    }
    if(lang!=="en") {
      assert.notEqual(policyLabels(id).terms,policyLabels("en").terms);
      assert.notEqual(pendingContact(id),pendingContact("en"));
    }
  });
}
test("unsupported languages use English",()=>{
  assert.deepEqual(policyText("__proto__"),policyText("en"));
  assert.deepEqual(policyLabels(null),policyLabels("en"));
});

import { CONTACT } from "../src/config/contact.js";
import { profileText } from "../src/services/profileText.mjs";
test("display the configured support group only after confirmation",()=>{
  assert.equal(CONTACT.email,"avsilks-support@googlegroups.com");
  for (const emailVerified of [false,true]) {
    const contact = {...CONTACT,emailVerified};
    assert.equal(profileText("te","AV Silks","",contact).address,emailVerified ? CONTACT.email : null);
  }
});
