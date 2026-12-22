import {WishProvider} from "./context/WishContext";
import Wishlist from "./pages/Wishlist";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import OwnerDashboard from "./pages/OwnerDashboard.jsx";
import FloatingChat from "./components/FloatingChat.jsx";
import { FEATURES } from "./config/features.js";
import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { onIdTokenChanged } from "firebase/auth";
import { observeAccount } from "./services/accountState";
import { auth } from "./firebase";
import Navbar from "./components/Navbar";
const Home = lazy(() => import("./pages/Home"));
const Cart = lazy(() => import("./pages/Cart"));
const Profile = lazy(() => import("./pages/Profile"));
const MyOrders = lazy(() => import("./pages/MyOrders"));
const Settings = lazy(() => import("./pages/Settings"));
const Login = lazy(() => import("./pages/Login"));
const Admin = lazy(() => import("./pages/Admin"));
const Checkout = lazy(() => import("./pages/Checkout"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Products = lazy(() => import("./pages/Products"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const PublicProvenance = lazy(() => import("./pages/PublicProvenance"));
const OrderDetails = lazy(() => import("./pages/orders/OrderDetails"));
import { CartProvider } from "./context/CartContext";
import { ProductProvider } from "./context/ProductContext";
import { OrderProvider } from "./context/OrderContext";
import { fetchTrustedAuthSession } from "./services/authSession";
import { dashboardAccess } from "./services/dashboardAccess.mjs";
import { isAdministrativeRole } from "./constants/roles";
import { BRAND } from "./config/branding";

function RequireAuth({ user, children }) {
  if (!user) { return <Navigate to="/login" replace />; }
  return children;
}


import { needsDetails } from "./services/customerDetails.mjs";

function CustomerCheck({user, trustedSession, children}) {
  const {pathname} = useLocation();
  if (!user?.uid || isAdministrativeRole(trustedSession?.role) || !needsDetails(pathname)
      || /^\/profile\/*$/i.test(pathname)) return children;
  return <Profile user={user}>{children}</Profile>;
}

function dashboardDestination(user,trustedSession){
  const target=dashboardAccess(user,trustedSession);

  if(target==="/login")
    return user?"/":"/login";

  return isAdministrativeRole(trustedSession?.role)
    ? target
    : "/";
}

function RequireDashboard({
user,trustedSession,path,children
}){
const target=dashboardDestination(user,trustedSession);

if(target!==path){
return <Navigate to={target} replace />;
}

return children;
}

import {signOut} from "firebase/auth";
import {useLocale} from "./context/LocaleContext";
import {endSession,safeCode,sessionText} from "./services/sessionRecovery.mjs";

function SessionRecovery(){
  const {locale}=useLocale();
  const words=sessionText(locale);
  const [slow,show]=useState(false);
  const [busy,lock]=useState(false);
  const [error,fail]=useState("");
  useEffect(()=>{
    const timer=setTimeout(()=>show(true),12000);
    return ()=>clearTimeout(timer);
  },[]);
  async function leave(){
    if(busy)return;
    lock(true);
    try{await endSession(auth,signOut,window)}
    catch(e){fail(safeCode(e));lock(false);return}
    window.location.replace("/login");
  }
  if(!slow)return <p role="status" style={{marginTop:8}}>Loading...</p>;
  const style={minHeight:46,padding:"8px 15px",margin:5,borderRadius:10,border:0,background:"#702222",color:"white"};
  return <div style={{padding:16}}>
    <p role="alert">{error?words[3]+" ("+error+")":words[0]}</p>
    <button style={style} disabled={busy} onClick={()=>window.location.reload()}>{words[1]}</button>
    <button style={style} disabled={busy} onClick={leave}>{words[2]}</button>
  </div>;
}

function App() {
  const [{ user, trustedSession, pendingEmail, authLoading }, setAccount] =
    useState({ user: null, trustedSession: null, pendingEmail: null, authLoading: true });
  // The login form remounts when the verification screen opens.
  const [nameFailureUid, setNameFailureUid] = useState(null);
  const observer = useRef(null);

  useEffect(() => {
    const subscription = observeAccount(auth, onIdTokenChanged,
      fetchTrustedAuthSession, setAccount,
      import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true");
    observer.current = subscription;
    return () => {
      observer.current = null;
      subscription.stop();
    };
  }, []);

  if (authLoading) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--color-cream-50)", color: "var(--color-wine-800)", fontFamily: "var(--font-family-body)" }}>
        <div style={{ textAlign: "center" }}>
          <strong style={{ fontSize: "20px" }}>{BRAND.name}</strong>
          <SessionRecovery />
        </div>
      </div>
    );
  }

  return (
    <OrderProvider user={user} trustedSession={trustedSession}>
      <ProductProvider>
        <CartProvider key={user?.uid || null} user={user}>
          <Router>
            <WishProvider key={user?.uid || null} uid={user?.uid}>
            <Navbar user={user} trustedSession={trustedSession}>
              <FloatingChat accountId={user?.uid} user={user} session={trustedSession} />
            </Navbar>
            <Suspense
              fallback={
                <div
                  style={{
                    minHeight: "50vh",
                    display: "grid",
                    placeItems: "center",
                    color: "var(--color-wine-800)"
                  }}
                >
                  Loading page...
                </div>
              }
            >
              <CustomerCheck user={user} trustedSession={trustedSession}>
              <Routes>
                <Route path="/" element={<Home />} />
              <Route path="/product/:id" element={<ProductDetails user={user} role={trustedSession?.role} />} />
              <Route path="/products" element={<Products />} />
              <Route path="/wishlist" element={<RequireAuth user={user}><Wishlist /></RequireAuth>} />
              <Route path="/cart" element={<RequireAuth user={user}><Cart /></RequireAuth>} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<PrivacyPolicy terms />} />
              <Route path="/provenance/:publicId" element={<PublicProvenance />} />
              <Route path="/login" element={user ? <Navigate to={dashboardDestination(user,trustedSession)} replace /> : <Login key={pendingEmail?.uid || "guest"} pendingUser={pendingEmail}
                onNameFailure={setNameFailureUid}
                nameNotSaved={Boolean(pendingEmail && pendingEmail.uid === nameFailureUid)}
                onVerified={u => observer.current?.sync(u)} />} />
              <Route path="/checkout" element={FEATURES.checkout ? (<RequireAuth user={user}><Checkout /></RequireAuth>) : <Navigate to="/cart" replace />} />
              <Route path="/orders" element={<RequireAuth user={user}><MyOrders user={user} /></RequireAuth>} />
              <Route path="/orders/:id" element={<RequireAuth user={user}><OrderDetails /></RequireAuth>} />
              <Route path="/profile" element={<RequireAuth user={user}><Profile user={user} /></RequireAuth>} />
              <Route path="/settings" element={<RequireAuth user={user}><Settings /></RequireAuth>} />

<Route path="/admin" element={
<RequireDashboard
user={user}
trustedSession={trustedSession}
path="/admin">

<AdminDashboard
user={user}
trustedSession={trustedSession}>
<Admin user={user}
trustedSession={trustedSession}/>

</AdminDashboard>
</RequireDashboard>
}/>

<Route path="/owner" element={
<RequireDashboard
user={user}
trustedSession={trustedSession}
path="/owner">

<OwnerDashboard
user={user}
trustedSession={trustedSession}>
<Admin user={user}
trustedSession={trustedSession}/>
</OwnerDashboard>
</RequireDashboard>
}/>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </CustomerCheck>
            </Suspense>
            </WishProvider>
          </Router>
        </CartProvider>
      </ProductProvider>
    </OrderProvider>
  );
}
export default App;
