import { invalid } from "./customerDetails.mjs";

// Client navigation only. Firestore rules and the API must independently authorize requests.
export function needsVerification(user) {
  return Boolean(user?.email && user.emailVerified !== true);
}

export async function submitAccount(mode, email, password = "", auth, sdk, fullName, onNameFailure) {
  const address = typeof email === "string" ? email.trim() : "";
  if (!address) return "invalid";
  if (mode === "reset") {
    try {
      await sdk.sendPasswordResetEmail(auth, address);
    } catch (error) {
      if (error?.code !== "auth/user-not-found") throw error;
    }
    return "resetSent";
  }
  if (mode === "register") {
    if (invalid({ name: fullName })) return "invalidName";
    // Count the minimum in code points. The SDK and HTML maxLength
    // measure UTF-16 units, so enforce their upper bound before splitting.
    if (typeof password !== "string" || password.length > 4096 ||
        Array.from(password).length < 8) return "policy";
    if (typeof sdk?.validatePassword !== "function") return "failed";
    const policy = await sdk.validatePassword(auth, password);
    if (policy?.isValid !== true) return "policy";
    if (typeof sdk.updateProfile !== "function") return "failed";
    const { user } = await sdk.createUserWithEmailAndPassword(auth, address, password);
    if (!user?.uid || auth.currentUser !== user) return "failed";
    try {
      await sdk.updateProfile(user, { displayName: fullName.trim() });
    } catch {
      // The account already exists. Do not submit registration a second time.
      if (auth.currentUser !== user) return "failed";
      onNameFailure?.(user.uid);
      return "nameNotSaved";
    }
  } else if (mode === "login") {
    if (typeof password !== "string" || !password) return "invalid";
    await sdk.signInWithEmailAndPassword(auth, address, password);
  } else {
    throw new Error("Unsupported account action");
  }
  return "";
}

export function currentAccount(auth, expected) {
  const user = auth.currentUser;
  return user?.uid && user.uid === expected?.uid && user.email === expected.email
    ? user : null;
}

export async function verifiedToken(auth, user, force = false) {
  if (!user?.email || auth.currentUser !== user || needsVerification(user)) return false;
  const email = user.email;
  const { claims } = await user.getIdTokenResult(force);
  return auth.currentUser === user && user.email === email && user.emailVerified === true &&
    claims?.sub === user.uid && claims.email === email && claims.email_verified === true;
}

export async function checkVerification(auth, expected) {
  const user = currentAccount(auth, expected);
  if (!user) return false;
  const email = user.email;
  await user.reload();
  if (user.email !== email || auth.currentUser !== user) return false;
  return verifiedToken(auth, user, true);
}

export async function refreshAccount(auth, expected, onVerified) {
  const user = currentAccount(auth, expected);
  if (!user) return "failed";
  const verified = await checkVerification(auth, expected);
  // Bind completion to the instance that started the operation, even for the same UID.
  if (currentAccount(auth, expected) !== user) return "failed";
  if (!verified) return user.emailVerified ? "retry" : "pending";
  const accepted = await onVerified?.(user);
  if (currentAccount(auth, expected) !== user) return "failed";
  if (!user.emailVerified) return "pending";
  return accepted === true ? "" : "retry";
}

export async function sendLink(auth, expected, send) {
  const user = currentAccount(auth, expected);
  if (!user || !needsVerification(user)) return "failed";
  await send(user);
  return currentAccount(auth, expected) === user ? "sent" : "failed";
}

export async function googleLogin(auth, Provider, popup) {
  await popup(auth, new Provider());
}

export function statusText(t, notice) {
  if (!notice) return "";
  return Object.hasOwn(t, notice) && typeof t[notice] === "string" ? t[notice] : t.failed;
}

export function errorKey(error) {
  switch (error?.code) {
    case "auth/network-request-failed": return "network";
    case "auth/too-many-requests": return "later";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request": return "cancelled";
    case "auth/popup-blocked":
    case "auth/operation-not-supported-in-this-environment": return "popup";
    case "auth/password-does-not-meet-requirements":
    case "auth/weak-password": return "policy";
    default: return "failed";
  }
}
