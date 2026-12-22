import { Link } from "react-router-dom";
import { policyLabels } from "../i18n/policyLabels.mjs";
import { lazy, useRef, useState } from "react";
import {
  GoogleAuthProvider, signInWithPopup, signOut, sendEmailVerification,
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, validatePassword, updateProfile
} from "firebase/auth";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { copy, limits } from "../services/customerDetails.mjs";
import { auth } from "../firebase";
import { BRAND } from "../config/branding";
import { useLocale } from "../context/LocaleContext";
import { submitAccount, refreshAccount, errorKey, sendLink, googleLogin, statusText } from "../services/accountAccess";
import { accountText } from "../i18n/accountText";
import "./AccountAccess.css";

const sdk = { signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, validatePassword, updateProfile };
const PhoneLogin = import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true"
  ? lazy(() => import("./PhoneLogin")) : null;

export default function Login({ pendingUser, onVerified, onNameFailure, nameNotSaved }) {
  const { locale } = useLocale();
  const t = accountText(locale);
  const [mode, setMode] = useState("login");
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [sent, setSent] = useState(false);
  const lock = useRef(false);

  function change(next) {
    setVisible(false);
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
    const fields = event.currentTarget.elements;
    const password = fields.password?.value ?? "";
    const fullName = fields.fullName?.value;
    setVisible(false);
    run(() => submitAccount(mode, email, password, auth, sdk, fullName, onNameFailure));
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
        {!pendingUser && mode !== "reset" && (
          <div className="access-modes">
            <button type="button" aria-pressed={mode === "login"} disabled={busy}
              onClick={() => change("login")}>{t.signInTab}</button>
            <button type="button" aria-pressed={mode === "register"} disabled={busy}
              onClick={() => change("register")}>{t.registerTab}</button>
          </div>
        )}
        <img src={BRAND.logo} alt={BRAND.name} width="48" height="48" />
        <h1 id="access-title">{title}</h1>
        {pendingUser ? (
          <>
            {!(pendingUser.verified && notice === "retry") && (
              <p>{!pendingUser.email ? t.failed : pendingUser.verified ? t.retry : t.instructions}</p>
            )}
            {nameNotSaved && <p role="alert">{t.nameNotSaved}</p>}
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
              {mode === "register" && (
                <label>{copy(locale)[0]}
                  <input name="fullName" autoComplete="name" required maxLength={limits[0]}
                    pattern=".*\S.*" disabled={busy} dir="auto" />
                </label>
              )}
              <label>{t.email}
                <input type="email" name="email" autoComplete="email" required
                  autoCapitalize="none" spellCheck={false} value={email}
                  onChange={e => setEmail(e.target.value)} disabled={busy} />
              </label>
              {mode !== "reset" && (
                <div className="access-password">
                  <label htmlFor="account-password">{t.password}</label>
                  <div className="access-password-row">
                    <input id="account-password" type={visible ? "text" : "password"}
                    name="password" required disabled={busy}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    minLength={mode === "register" ? 8 : undefined}
                    maxLength={mode === "register" ? 4096 : undefined}
                    aria-describedby={mode === "register" ? "access-hint" : undefined} />
                    <button type="button" disabled={busy} aria-controls="account-password"
                      aria-label={visible ? t.hidePassword : t.showPassword}
                      onClick={() => setVisible(value => !value)}>
                      {visible ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
                    </button>
                  </div>
                  {mode === "register" && <small id="access-hint">{t.policy}</small>}
                </div>
              )}
              <button type="submit" className="primary" disabled={busy}>
                {mode === "reset" ? t.sendReset : title}
              </button>
            </form>
            {mode==="register" && <div style={{display:"flex",flexWrap:"wrap",gap:"4px 16px",justifyContent:"center"}}>
              {["privacy","terms"].map(key=><Link key={key} to={"/"+key} target="_blank" rel="noopener noreferrer"
                style={{color:"#702333",padding:"12px 0",textDecoration:"underline"}}>{policyLabels(locale)[key]}</Link>)}
            </div>}
            {mode === "login" && <button className="link" disabled={busy}
              onClick={() => change("reset")}>{t.forgot}</button>}
            {mode === "reset" && <button className="link" disabled={busy}
              onClick={() => change("login")}>{t.login}</button>}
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
