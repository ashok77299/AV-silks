import { lazy, useRef, useState } from "react";
import {
  GoogleAuthProvider, signInWithPopup, signOut, sendEmailVerification,
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, validatePassword
} from "firebase/auth";
import { auth } from "../firebase";
import { BRAND } from "../config/branding";
import { useLocale } from "../context/LocaleContext";
import { submitAccount, refreshAccount, errorKey, sendLink, googleLogin, statusText } from "../services/accountAccess";
import { accountText } from "../i18n/accountText";
import "./AccountAccess.css";

const sdk = { signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, validatePassword };
const PhoneLogin = import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true"
  ? lazy(() => import("./PhoneLogin")) : null;

export default function Login({ pendingUser, onVerified }) {
  const { locale } = useLocale();
  const t = accountText(locale);
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [sent, setSent] = useState(false);
  const lock = useRef(false);

  function change(next) {
    setMode(next);
    setNotice("");
  }

  async function run(action) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setNotice("");
    try {
      setNotice((await action()) || "");
    } catch (err) {
      setNotice(errorKey(err));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    const password = event.currentTarget.elements.password?.value ?? "";
    run(() => submitAccount(mode, email, password, auth, sdk));
  }

  async function requestLink() {
    const result = await sendLink(auth, pendingUser, sendEmailVerification);
    setSent(result === "sent");
    return result;
  }

  if (PhoneLogin && mode === "phone" && !pendingUser) {
    return <><button type="button" onClick={() => change("login")}>{t.login}</button><PhoneLogin /></>;
  }

  const title = pendingUser ? t.verify : t[mode];
  return (
    <main className="av-access">
      <section aria-labelledby="access-title">
        <img src={BRAND.logo} alt={BRAND.name} width="76" height="76" />
        <h1 id="access-title">{title}</h1>
        {pendingUser ? (
          <>
            {!(pendingUser.verified && notice === "retry") && (
              <p>{!pendingUser.email ? t.failed : pendingUser.verified ? t.retry : t.instructions}</p>
            )}
            <strong dir="auto">{pendingUser.email}</strong>
            {pendingUser.email && !pendingUser.verified && (
              <button className="primary" disabled={busy} onClick={() => run(requestLink)}>
                {sent ? t.resend : t.send}
              </button>
            )}
            {pendingUser.email && (
              <button disabled={busy} onClick={() => run(() => refreshAccount(auth, pendingUser, onVerified))}>{t.check}</button>
            )}
            <button className="link" disabled={busy}
              onClick={() => run(() => signOut(auth))}>{t.logout}</button>
          </>
        ) : (
          <>
            {mode !== "reset" && <>
              <button type="button" disabled={busy} onClick={() => run(() => googleLogin(auth, GoogleAuthProvider, signInWithPopup))}>{t.google}</button>
              <span className="divider">{t.or}</span>
            </>}
            <form key={mode} onSubmit={submit}>
              <label>{t.email}
                <input type="email" name="email" autoComplete="email" required
                  autoCapitalize="none" spellCheck={false} value={email}
                  onChange={e => setEmail(e.target.value)} disabled={busy} />
              </label>
              {mode !== "reset" && (
                <label>{t.password}
                  <input type="password" name="password" required disabled={busy}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    minLength={mode === "register" ? 15 : undefined}
                    maxLength={mode === "register" ? 4096 : undefined}
                    aria-describedby={mode === "register" ? "access-hint" : undefined} />
                  {mode === "register" && <small id="access-hint">{t.policy}</small>}
                </label>
              )}
              <button type="submit" className="primary" disabled={busy}>
                {mode === "reset" ? t.sendReset : title}
              </button>
            </form>
            {mode === "login" && <button className="link" disabled={busy}
              onClick={() => change("reset")}>{t.forgot}</button>}
            <button className="link" disabled={busy}
              onClick={() => change(mode === "login" ? "register" : "login")}>
              {mode === "login" ? t.register : t.login}
            </button>
            {import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true" && <button disabled={busy} onClick={() => change("phone")}>
              Phone OTP (emulator)
            </button>}
          </>
        )}
        <div role="status" aria-live="polite">{busy ? t.wait : statusText(t, notice)}</div>
      </section>
    </main>
  );
}
