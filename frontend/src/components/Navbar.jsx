import { policyLabels } from "../i18n/policyLabels.mjs";
import {useWish} from "../context/WishContext";
import {FaHeart as WishHeart} from "react-icons/fa";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaHome,
  FaShoppingBag,
  FaBoxOpen,
  FaUser,
  FaCog,
  FaUserShield,
  FaSignInAlt,
  FaSignOutAlt,
  FaFileAlt,
  FaShieldAlt
} from "react-icons/fa";
import { signOut } from "firebase/auth";
import { endSession,safeCode,sessionText } from "../services/sessionRecovery.mjs";

import { auth } from "../firebase";
import { useCart } from "../context/CartContext";
import { FEATURES } from "../config/features.js";
import { BRAND } from "../config/branding";
import { useLocale } from "../context/LocaleContext";
import { dashboardAccess } from "../services/dashboardAccess.mjs";
import { isAdministrativeRole } from "../constants/roles";
import LanguageSwitcher from "./LanguageSwitcher";
import "./Navbar.css";
import { getFirestore, doc, getDocFromServer } from "firebase/firestore";
import { readDrawerName } from "../services/shopLabels.mjs";

function DrawerName({uid,fallback}){
  const [name,setName]=useState("");
  useEffect(()=>{
    let active=true;
    readDrawerName(uid, async id=>{
      if(auth.currentUser?.uid!==id)return "";
      const snap=await getDocFromServer(doc(getFirestore(auth.app),"customerProfiles",id));
      return snap.data()?.name;
    }).then(value=>{if(active && auth.currentUser?.uid===uid)setName(value)});
    return ()=>{active=false};
  },[uid]);
  return <bdi>{name||fallback}</bdi>;
}

function Navbar({ user, trustedSession, children }) {
  const [isOpen, setIsOpen] = useState(false);
  const { cart = [] } = useCart();
  const [exiting,setExiting]=useState(false);
  const { t, locale } = useLocale();
  const wishes=useWish();
  const guestHint = {
    te: "మీ ప్రొఫైల్ చూడటానికి లాగిన్ అవ్వండి",
    en: "Sign in to view your profile",
    hi: "अपनी प्रोफ़ाइल देखने के लिए लॉग इन करें",
    ta: "உங்கள் சுயவிவரத்தைப் பார்க்க உள்நுழையவும்",
    kn: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ನೋಡಲು ಲಾಗಿನ್ ಮಾಡಿ"
  };

  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const dashboard=dashboardAccess(user,trustedSession);
const isAdmin = isAdministrativeRole(trustedSession?.role)
  && (dashboard==="/admin" || dashboard==="/owner");

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  function closeDrawer() {
    setIsOpen(false);
  }

  async function handleLogout() {
    if(exiting)return;
    setExiting(true);
    try{
      await endSession(auth,signOut,window);
    }catch(error){
      setExiting(false);
      alert(sessionText(locale)[3]+" ("+safeCode(error)+")");
      return;
    }
    // Load a fresh document after confirmed sign-out, even if a lazy route stalls.
    window.location.replace("/login");
  }

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <button
            type="button"
            className="site-header__icon-button"
            onClick={() => setIsOpen(true)}
            aria-label={t("aria.openMenu")}
          >
            <FaBars />
          </button>

          <Link
            to="/"
            className="site-header__brand"
            aria-label={t("aria.brandHome", { brand: BRAND.name })}
          >
            <img
              src={BRAND.logo}
              className="site-header__logo"
              alt=""
              loading="eager"
              decoding="async"
            />

            <span className="site-header__brand-text">
              <strong>{BRAND.name}</strong>
              <small>{BRAND.tagline}</small>
            </span>
          </Link>

          <nav
            className="site-header__desktop-nav"
            aria-label={t("aria.mainNavigation")}
          >
            <Link to="/">{t("nav.home")}</Link>
            <a href="/#featured-products">{t("nav.collection")}</a>
            <Link to="/privacy">{policyLabels(locale).privacy}</Link>
            <Link to="/terms">{policyLabels(locale).terms}</Link>
          </nav>

          <div className="site-header__actions">
            {children}
            {user ? (
              <Link
                to="/profile"
                className="site-header__account"
                aria-label={t("aria.profile")}
              >
                <FaUser />
                <span>{t("actions.profile")}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="site-header__account"
                aria-label={t("aria.login")}
              >
                <FaSignInAlt />
                <span>{t("actions.login")}</span>
              </Link>
            )}

            <Link
              to="/cart"
              className="site-header__cart"
              aria-label={t("aria.cartItems", { count: cartCount })}
            >
              <FaShoppingBag />

              {cartCount > 0 ? (
                <span className="site-header__cart-badge">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </Link>
          </div>
        </div>
      </header>

      <div
        className={`nav-overlay ${
          isOpen ? "nav-overlay--visible" : ""
        }`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside
        className={`nav-drawer ${
          isOpen ? "nav-drawer--open" : ""
        }`}
        aria-hidden={!isOpen}
        aria-label={t("aria.drawer")}
      >
        <div className="nav-drawer__header">
          <Link
            to="/"
            className="nav-drawer__brand"
            onClick={closeDrawer}
          >
            <img
              src={BRAND.logo}
              alt=""
              loading="eager"
              decoding="async"
            />
            <div>
              <strong>{BRAND.name}</strong>
              <small>{BRAND.tagline}</small>
            </div>
          </Link>

          <button
            type="button"
            className="nav-drawer__close"
            onClick={closeDrawer}
            aria-label={t("aria.closeMenu")}
          >
            <FaTimes />
          </button>
        </div>

        <div className="nav-drawer__account">
          <div className="nav-drawer__avatar">
            <FaUser />
          </div>

          <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
            <strong style={{whiteSpace:"normal",overflowWrap:"anywhere",overflow:"visible",textOverflow:"clip",lineHeight:1.45}}>
              {isOpen && user?.uid
                ? <DrawerName key={user.uid} uid={user.uid} fallback={user.displayName || t("account.welcome",{brand:BRAND.name})} />
                : t("account.welcome",{brand:BRAND.name})}
            </strong>

            <span>
              {user
                ? t("account.shoppingAccount")
                : FEATURES.checkout
                  ? t("account.loginPrompt")
                  : (guestHint[locale?.split("-")[0]] ?? guestHint.en)}
            </span>
          </div>
        </div>

        <div className="nav-drawer__language">
          <LanguageSwitcher />
        </div>

        <nav className="nav-drawer__links">
          <Link to="/" onClick={closeDrawer}>
            <FaHome />
            <span>{t("nav.home")}</span>
          </Link>

          <Link to="/cart" onClick={closeDrawer}>
            <FaShoppingBag />
            <span>{t("nav.myCart")}</span>

            {cartCount > 0 ? (
              <small>{cartCount}</small>
            ) : null}
          </Link>

          {user ? (
            <>
              <Link to="/wishlist" onClick={closeDrawer}>
                <WishHeart />
                <span style={{whiteSpace:"normal",overflowWrap:"anywhere"}}>{wishes.t[0]} {wishes.state==="ready"?"("+wishes.ids.size+")":""}</span>
              </Link>
              <Link to="/profile" onClick={closeDrawer}>
                <FaUser />
                <span>{t("nav.myProfile")}</span>
              </Link>

              <Link to="/orders" onClick={closeDrawer}>
                <FaBoxOpen />
                <span>{t("nav.myOrders")}</span>
              </Link>

              <Link to="/settings" onClick={closeDrawer}>
                <FaCog />
                <span>{t("nav.settings")}</span>
              </Link>
            </>
          ) : (
            <Link
              to="/login"
              onClick={closeDrawer}
              className="nav-drawer__login-link"
            >
              <FaSignInAlt />
              <span>{t("nav.loginRegister")}</span>
            </Link>
          )}

          <Link to="/privacy" onClick={closeDrawer}>
            <FaShieldAlt />
            <span>{policyLabels(locale).privacy}</span>
          </Link>
          <Link to="/terms" onClick={closeDrawer}>
            <FaFileAlt />
            <span>{policyLabels(locale).terms}</span>
          </Link>

          {isAdmin ? (
            <Link
              to={dashboard}
              onClick={closeDrawer}
              className="nav-drawer__admin-link"
            >
              <FaUserShield />
              <span>{dashboard==="/owner"?"Owner Dashboard":t("nav.adminPanel")}</span>
            </Link>
          ) : null}
        </nav>

        <div className="nav-drawer__footer">
          {user ? (
            <button
              type="button"
              className="nav-drawer__logout"
              disabled={exiting} onClick={handleLogout}
            >
              <FaSignOutAlt />
              {t("actions.logout")}
            </button>
          ) : (
            <Link
              to="/login"
              className="btn btn--primary nav-drawer__login-button"
              onClick={closeDrawer}
            >
              <FaSignInAlt />
              {t("actions.loginToBrand", { brand: BRAND.name })}
            </Link>
          )}

          <small>
            {BRAND.copyright}
          </small>
        </div>
      </aside>
    </>
  );
}

export default Navbar;
