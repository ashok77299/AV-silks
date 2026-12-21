import { bounded } from "./sessionRecovery.mjs";
import { verifiedToken } from "./accountAccess.js";

// React navigation only. Protected endpoints must enforce their own policy.
export function observeAccount(auth, subscribe, fetchSession, publish, allowPhone = false) {
  let generation = 0;
  let active = true;
  let accepted = null;

  // Only an accepted account published by this generation may report success.
  async function sync(user) {
    if (!active || auth.currentUser !== user) return false;
    const ticket = ++generation;
    const current = () => active && ticket === generation && auth.currentUser === user;
    const email = user?.email;
    const phone = allowPhone && !email && Boolean(user?.phoneNumber);
    const pending = () => {
      accepted = null;
      publish({ user: null, trustedSession: null, authLoading: false,
        pendingEmail: user ? { uid: user.uid, email: user.email,
          verified: user.emailVerified === true } : null });
      return false;
    };
    if (!user || (!phone && (!email || !user.emailVerified))) return pending();

    if (accepted && (accepted.user !== user || accepted.email !== email)) {
      accepted = null;
      publish({ user: null, trustedSession: null, pendingEmail: null, authLoading: true });
    }
    // Never force token refresh in the observer. A refresh emits another event.
    let valid = phone;
    try {
      if (!phone) valid = await verifiedToken(auth, user);
    } catch {
      valid = false;
    }
    if (!current()) return false;
    if (!valid || user.email !== email) return pending();

    if (!accepted) {
      publish({ user: null, trustedSession: null, pendingEmail: null, authLoading: true });
    }
    let session = null;
    try {
      session = await bounded(()=>fetchSession(user),9000);
    } catch {
      // Never retain an old administrative role when a lookup fails.
    }
    if (!current()) return false;
    if (user.email !== email || (!phone && !user.emailVerified)) return pending();
    accepted = { user, email };
    publish({ user, trustedSession: session?.uid === user.uid ? session : null,
      pendingEmail: null, authLoading: false });
    return true;
  }

  const unsubscribe = subscribe(auth, sync);
  return {
    sync,
    stop() {
      active = false;
      unsubscribe();
    }
  };
}
