import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { submitAccount, checkVerification, needsVerification, errorKey } from "../src/services/accountAccess.js";
import { accountText } from "../src/i18n/accountText.js";

const address = "test@example.invalid";

test("registration checks both length boundaries and the Firebase policy", async () => {
  const sdk = { validatePassword: async () => ({ isValid: false }) };
  for (const n of [14, 4097]) {
    assert.equal(await submitAccount("register", address, "a".repeat(n), {}, {}), "policy");
  }
  assert.equal(await submitAccount("register", address, "a".repeat(15), {}, sdk), "policy");
  const calls = [];
  sdk.validatePassword = async () => ({ isValid: true });
  sdk.createUserWithEmailAndPassword = (...args) => calls.push(args);
  const password = " " + "a".repeat(13) + " ";
  await submitAccount("register", " " + address, password, {}, sdk);
  assert.deepEqual(calls, [[{}, address, password]]);
});

test("existing users can attempt login independently of new password limits", async () => {
  let args;
  await submitAccount("login", address, "legacy", {}, {
    signInWithEmailAndPassword(...values) { args = values; }
  });
  assert.deepEqual(args, [{}, address, "legacy"]);
});

test("reset and account errors do not display account existence", async () => {
  for (const missing of [true, false]) {
    assert.equal(await submitAccount("reset", address, "", {}, {
      async sendPasswordResetEmail() {
        if (missing) throw { code: "auth/user-not-found" };
      }
    }), "resetSent");
  }
  for (const code of ["auth/user-not-found", "auth/email-already-in-use", "auth/wrong-password"]) {
    assert.equal(errorKey({ code, message: address }), "failed");
  }
  assert.equal(errorKey({ code: "auth/popup-blocked" }), "popup");
});

test("pending email is gated before the trusted session lookup", () => {
  assert.equal(needsVerification(null), false);
  assert.equal(needsVerification({ phoneNumber: "test" }), false);
  assert.equal(needsVerification({ email: address }), true);
  assert.equal(needsVerification({ email: address, emailVerified: true }), false);
  const app = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
  assert.match(app, /setUser\(pending \? null : currentUser\)[\s\S]*if \(!currentUser \|\| pending\)[^}]*return;[\s\S]*await fetchTrustedAuthSession/);
});

test("refresh requires verification, a fresh token and the same session", async () => {
  const calls = [];
  const user = { emailVerified: false, async reload() {}, async getIdToken(force) { calls.push(force); } };
  const auth = { currentUser: user };
  assert.equal(await checkVerification(auth, user), false);
  assert.deepEqual(calls, []);
  user.emailVerified = true;
  assert.equal(await checkVerification(auth, user), true);
  assert.deepEqual(calls, [true]);
  user.reload = async () => { auth.currentUser = null; };
  assert.equal(await checkVerification(auth, user), false);
  assert.deepEqual(calls, [true]);
});

test("five locales provide account labels and fallback messages", () => {
  const labels = new Set();
  for (const locale of ["te", "en", "hi", "ta", "kn"]) {
    const text = accountText(locale);
    labels.add(text.login);
    for (const value of Object.values(text)) assert.ok(value.trim());
  }
  assert.equal(labels.size, 5);
  assert.deepEqual(accountText("unknown"), accountText("en"));
});
