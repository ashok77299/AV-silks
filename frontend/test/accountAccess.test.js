import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { submitAccount, checkVerification, refreshAccount, needsVerification, errorKey, sendLink, googleLogin, statusText } from "../src/services/accountAccess.js";
import { accountText } from "../src/i18n/accountText.js";

import { observeAccount } from "../src/services/accountState.js";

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
  assert.match(app, /observeAccount\(auth, onIdTokenChanged/);
  const login = readFileSync(new URL("../src/pages/Login.jsx", import.meta.url), "utf8");
  assert.doesNotMatch(login, /location\.reload/);
  assert.match(login, /refreshAccount\(auth, pendingUser, onVerified\)/);
});

function fixture() {
  const claims = { sub: "u1", email: address, email_verified: true };
  const user = { uid: "u1", email: address, emailVerified: true,
    async reload() {}, async getIdTokenResult() { return { claims }; } };
  return { user, claims, auth: { currentUser: user } };
}

test("refresh requires verification, a fresh token and the same session", async () => {
  const { user, auth, claims } = fixture();
  const calls = [];
  user.getIdTokenResult = async force => { calls.push(force); return { claims }; };
  user.emailVerified = false;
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

test("registration fails closed on missing inputs, invalid policy or SDK errors", async () => {
  const password = "x".repeat(15);
  for (const value of [undefined, null, 123, "🙂".repeat(8)]) {
    assert.equal(await submitAccount("register", address, value, {}, {}), "policy");
  }
  const register = sdk => submitAccount("register", address, password, {}, sdk);
  assert.equal(await register({}), "failed");
  assert.equal(await register({ validatePassword: () => ({ isValid: "false" }) }), "policy");
  await assert.rejects(register({ validatePassword() { throw Error("offline"); } }), /offline/);
  const sdk = { validatePassword: () => ({ isValid: true }), createUserWithEmailAndPassword() {} };
  assert.equal(await submitAccount("register", address, "a".repeat(4096), {}, sdk), "");
});

test("verification email uses the active instance with matching UID and email", async () => {
  const { auth, user } = fixture();
  user.emailVerified = false;
  const expected = { uid: user.uid, email: address };
  const calls = [];
  const send = u => calls.push(u);
  assert.equal(await sendLink(auth, expected, send), "sent");
  auth.currentUser = { ...user, email: "different@example.invalid" };
  assert.equal(await sendLink(auth, expected, send), "failed");
  auth.currentUser = { ...user, uid: "u2" };
  assert.equal(await sendLink(auth, expected, send), "failed");
  assert.deepEqual(calls, [user]);
});

test("Google popup receives the right provider and preserves cancellation errors", async () => {
  const auth = {};
  class Provider {}
  await googleLogin(auth, Provider, (a, p) => {
    assert.equal(a, auth);
    assert.ok(p instanceof Provider);
  });
  await assert.rejects(googleLogin(auth, Provider, async () => {
    throw { code: "auth/popup-closed-by-user" };
  }), e => errorKey(e) === "cancelled");
});

test("unknown notices fall back safely in every language", () => {
  for (const locale of ["en", "te", "hi", "kn", "ta"]) {
    const t = accountText(locale);
    assert.equal(statusText(t, ""), "");
    for (const key of ["constructor", "missing"]) assert.equal(statusText(t, key), t.failed);
    for (const key of ["network", "later", "cancelled", "popup", "policy", "failed",
      "invalid", "resetSent", "sent", "pending", "retry", "wait"]) assert.ok(t[key]?.trim());
  }
});

test("a replaced session or lost verification during refresh cannot pass", async () => {
  for (const replace of [true, false]) {
    const { auth, user, claims } = fixture();
    user.getIdTokenResult = async () => {
      if (replace) auth.currentUser = { ...user };
      else user.emailVerified = false;
      return { claims };
    };
    assert.equal(await checkVerification(auth, user), false);
  }
});

function watch(auth, lookup) {
  const states = [];
  let notify;
  const observer = observeAccount(auth, (_, fn) => {
    notify = fn;
    return () => {};
  }, lookup, state => states.push(state));
  return { notify, states, observer };
}

test("cold start and same-UID events require matching verified claims before lookup", async () => {
  const { auth, user, claims } = fixture();
  let calls = 0;
  const { notify, states } = watch(auth, async () => {
    calls++;
    return { uid: user.uid, role: "customer" };
  });
  for (const overrides of [{ email_verified: false }, { sub: "other" }, { email: "other" }]) {
    user.getIdTokenResult = async () => ({ claims: { ...claims, ...overrides } });
    await notify(user);
    assert.equal(states.at(-1).user, null);
  }
  user.getIdTokenResult = async () => { throw Error("offline"); };
  await notify(user);
  assert.equal(states.at(-1).pendingEmail.uid, user.uid);
  assert.equal(calls, 0);
  user.getIdTokenResult = async force => {
    assert.equal(force, false);
    return { claims };
  };
  await notify(user);
  assert.equal(calls, 1);
  assert.equal(states.at(-1).user, user);
  assert.equal(states.at(-1).pendingEmail, null);
});

test("late role results and failures cannot overwrite a newer session", async () => {
  for (const fail of [true, false]) {
    const { auth, user } = fixture();
    let finish;
    const { notify, states, observer } = watch(auth, async u => {
      if (u === user) return new Promise((resolve, reject) => {
        finish = () => fail ? reject(Error("old")) : resolve({ uid: u.uid, role: "admin" });
      });
      return { uid: u.uid, role: "customer" };
    });
    const first = notify(user);
    await new Promise(resolve => setImmediate(resolve));
    auth.currentUser = { ...user };
    await notify(auth.currentUser);
    finish();
    await first;
    assert.equal(states.at(-1).trustedSession.role, "customer");
    observer.stop();
    const count = states.length;
    await notify(auth.currentUser);
    assert.equal(states.length, count);
  }
});

test("only an explicit acceptance clears the verification notice", async () => {
  const { auth, user } = fixture();
  const expected = { uid: user.uid, email: user.email };
  for (const callback of [undefined, async () => {}, async () => false]) {
    assert.equal(await refreshAccount(auth, expected, callback), "retry");
  }
  const { observer, states } = watch(auth, async u => ({ uid: u.uid, role: "customer" }));
  assert.equal(await refreshAccount(auth, expected, observer.sync), "");
  assert.equal(states.at(-1).user, user);
  observer.stop();
  assert.equal(await refreshAccount(auth, expected, observer.sync), "retry");
});

test("stale claims during sync return retry without a role lookup", async () => {
  const { auth, user, claims } = fixture();
  let calls = 0;
  const { observer, states } = watch(auth, async () => { calls++; });
  user.getIdTokenResult = async force => ({ claims: { ...claims, email_verified: force } });
  assert.equal(await refreshAccount(auth, user, observer.sync), "retry");
  assert.equal(states.at(-1).user, null);
  assert.equal(states.at(-1).pendingEmail.verified, true);
  user.getIdTokenResult = async () => ({ claims: { ...claims, email_verified: false } });
  assert.equal(await refreshAccount(auth, user, observer.sync), "retry");
  user.emailVerified = false;
  assert.equal(await refreshAccount(auth, user, observer.sync), "pending");
  assert.equal(calls, 0);
});

test("a same-UID replacement during sync cannot acknowledge the old session", async () => {
  const { auth, user } = fixture();
  assert.equal(await refreshAccount(auth, user, async () => {
    auth.currentUser = { ...user };
    return true;
  }), "failed");
});
