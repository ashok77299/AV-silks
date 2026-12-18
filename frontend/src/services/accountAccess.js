// Client navigation only. Firestore rules and the API must independently authorize requests.
export function needsVerification(user) {
  return Boolean(user?.email && user.emailVerified !== true);
}

export async function submitAccount(mode, email, password, auth, sdk) {
  const address = email.trim();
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
    if (Array.from(password).length < 15 || password.length > 4096) return "policy";
    const policy = await sdk.validatePassword(auth, password);
    if (!policy?.isValid) return "policy";
    await sdk.createUserWithEmailAndPassword(auth, address, password);
  } else if (mode === "login") {
    await sdk.signInWithEmailAndPassword(auth, address, password);
  } else {
    throw new Error("Unsupported account action");
  }
  return "";
}

export async function checkVerification(auth, user) {
  if (!user || auth.currentUser !== user) return false;
  await user.reload();
  if (auth.currentUser !== user || !user.emailVerified) return false;
  await user.getIdToken(true);
  return auth.currentUser === user;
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
