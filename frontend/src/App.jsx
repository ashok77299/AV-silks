import AdminDashboard from "./pages/AdminDashboard.jsx";
import OwnerDashboard from "./pages/OwnerDashboard.jsx";
import FloatingChat from "./components/FloatingChat.jsx";
import { FEATURES } from "./config/features.js";
import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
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

function App() {
  const [{ user, trustedSession, pendingEmail, authLoading }, setAccount] =
    useState({ user: null, trustedSession: null, pendingEmail: null, authLoading: true });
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
          <p style={{ marginTop: "8px" }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <OrderProvider user={user} trustedSession={trustedSession}>
      <ProductProvider>
        <CartProvider>
          <Router>
            <Navbar user={user} trustedSession={trustedSession} />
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
              <Routes>
                <Route path="/" element={<Home />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/products" element={<Products />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/provenance/:publicId" element={<PublicProvenance />} />
              <Route path="/login" element={user ? <Navigate to={dashboardDestination(user,trustedSession)} replace /> : <Login key={pendingEmail?.uid || "guest"} pendingUser={pendingEmail} onVerified={u => observer.current?.sync(u)} />} />
              <Route path="/checkout" element={FEATURES.checkout ? (<RequireAuth user={user}><Checkout /></RequireAuth>) : <Navigate to="/cart" replace />} />
              <Route path="/orders" element={<RequireAuth user={user}><MyOrders /></RequireAuth>} />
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
            </Suspense>
            <FloatingChat accountId={user?.uid} user={user} session={trustedSession} />
          </Router>
        </CartProvider>
      </ProductProvider>
    </OrderProvider>
  );
}
export default App;
