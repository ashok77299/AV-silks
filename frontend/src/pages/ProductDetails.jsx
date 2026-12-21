import {useWish} from "../context/WishContext";
import { shopLabels } from "../services/shopLabels.mjs";
import { details, money, purchaseState } from "../services/productState.mjs";
import { FEATURES } from "../config/features.js";
import {discount} from "../services/priceDiscount.mjs";
import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { useLocale } from '../context/LocaleContext';
import ProductCard from '../components/ProductCard';
import { getRuleBasedRecommendations } from '../services/recommendations';
import { FaArrowLeft } from 'react-icons/fa';

import ProductPhoto from "../components/ProductPhoto.jsx";
import { productPhotos } from "../services/productPhotos.mjs";

import ProductReviews from "../components/ProductReviews.jsx";

function ProductDetails({user,role}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products,loading,error } = useProducts();
  const { addToCart, canUseCart } = useCart();
  const { locale, t } = useLocale();
  const words = shopLabels(locale);

  const product = products.find(
    (item) => String(item.id) === String(id)
  );



  // Start each new product at its gallery, before the browser paints it.
  // A live stock update, cart update or review must not interrupt reading.
  const openedProductId = React.useRef(null);
  const productReady = Boolean(product);
  React.useLayoutEffect(() => {
    if (!productReady || openedProductId.current === id) return;
    openedProductId.current = id;
    window.scrollTo({top:0,left:0,behavior:"instant"});
  }, [id,productReady]);

  const wishes=useWish();
  const saved=wishes.ids.has(id);
  const labels=details(locale,product);
  const state=purchaseState(product,loading,error);
  const blocked=state!=="available";
  const status=state==="empty"?words.empty:blocked?labels[state]:
    product.stock<=5?words.low(product.stock):words.available+" · "+product.stock;
  function add(){
    if(blocked)return;
    return canUseCart ? addToCart(product) : navigate("/login");
  }
  function proceed(){
    if(blocked)return;
    if(!canUseCart)return navigate("/login");
    if(FEATURES.checkout)return navigate("/checkout",{state:{product}});
    navigate("/cart");
  }

  const actualMRP=Number(
    product?.originalPrice||
    product?.mrp||
    product?.price||0
  );

  const sellingPrice=Number(
    product?.salePrice||
    product?.price||0
  );

  const currentDiscount=discount(
    actualMRP,sellingPrice
  );

  const recommendations =
    useMemo(
      () =>
        getRuleBasedRecommendations(
          products,
          product,
          {
            limit: 4,
            locale
          }
        ),
      [
        products,
        product,
        locale
      ]
    );

  const productImages = useMemo(()=>productPhotos(product),[product]);

  const [selectedImage, setSelectedImage] =
    useState("");
  const [isZoomOpen, setIsZoomOpen] =
    useState(false);
  const [zoomScale, setZoomScale] =
    useState(1);
  const [zoomOffset, setZoomOffset] =
    useState({ x: 0, y: 0 });
  const [touchStartDistance, setTouchStartDistance] =
    useState(null);
  const [touchStartPoint, setTouchStartPoint] =
    useState(null);

  useEffect(() => {
    setSelectedImage(productImages[0] || "");
    setIsZoomOpen(false);
  }, [productImages]);

  const activePhoto=productImages.includes(selectedImage)?selectedImage:(productImages[0]||"");
  if (!product) {
    return (
      <div
        style={{
          padding: "40px",
          textAlign: "center"
        }}
      >
        {loading?labels.loading:labels.absent}
      </div>
    );
  }

  return (
    <div style={{ background: "#f4f6f8", minHeight: "100vh", paddingBottom: "calc(128px + env(safe-area-inset-bottom))" }}>
      {/* Top Header */}
      <div style={{ background: "white", padding: "15px 20px", display: "flex", alignItems: "center", gap: "15px", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 5px rgba(0,0,0,0.05)" }}>
        <button type="button" aria-label={labels.back} onClick={()=>navigate(-1)} style={{border:0,background:"transparent",minWidth:44,minHeight:44}}><FaArrowLeft size={20} color="#4a1c1c" /></button>
        <h3 style={{ margin: 0, color: "#4a1c1c", fontSize: "18px" }}>{labels.title}</h3>
      </div>

      {/* Product Image Gallery */}
      <div
        style={{
          background: "white",
          paddingBottom: "14px"
        }}
      >
        <div
          style={{
            width: "100%",
            height: "380px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            position: "relative",
            overflow: "hidden"
          }}
        >
          {currentDiscount > 0 && (
            <span
              style={{
                position: "absolute",
                top: "15px",
                left: "15px",
                background: "#d32f2f",
                color: "white",
                padding: "5px 10px",
                borderRadius: "5px",
                fontSize: "12px",
                fontWeight: "bold",
                zIndex: 10
              }}
            >
              {currentDiscount}% {words.off}
            </span>
          )}

          <ProductPhoto key={activePhoto} src={activePhoto} alt={product.name}
            loading="eager" onClick={()=>setIsZoomOpen(true)}
            style={{width:"100%",height:"100%",objectFit:"contain",background:"#fff",cursor:"zoom-in"}} />
        </div>

        {productImages.length > 1 && (
          <div
            style={{
              display: "flex",
              gap: "10px",
              overflowX: "auto",
              padding: "12px 14px 0"
            }}
          >
            {productImages.map((imageUrl, index) => (
              <button
                key={`${imageUrl}-${index}`}
                type="button"
                onClick={() =>
                  setSelectedImage(imageUrl)
                }
                style={{
                  width: "74px",
                  minWidth: "74px",
                  height: "92px",
                  padding: 0,
                  border:
                    selectedImage === imageUrl
                      ? "3px solid #4a1c1c"
                      : "1px solid #ddd",
                  borderRadius: "10px",
                  overflow: "hidden",
                  background: "#fff"
                }}
              >
                <ProductPhoto
                  src={imageUrl}
                  alt={`${product.name} ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover"
                  }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div style={{ padding: "20px", background: "white", marginTop: "10px", borderRadius: "15px 15px 0 0", boxShadow: "0 -5px 10px rgba(0,0,0,0.02)" }}>
        <h2 style={{marginBottom:10,overflowWrap:"anywhere",fontSize:22}}>{product.name}</h2>
        <div style={{display:"flex",alignItems:"baseline",gap:12,flexWrap:"wrap",marginBottom:12}}>
          <strong style={{color:"#4a1c1c",fontSize:26}}>{state==="noPrice"?labels.noPrice:money(sellingPrice)}</strong>
          {state!=="noPrice" && currentDiscount>0 && <del>{money(actualMRP)}</del>}
        </div>
        <p role="status" style={{color:blocked?"#99251f":"#155a43",fontWeight:700,marginBottom:16}}>{status}</p>
        <div className="av-wish-actions">
          <button type="button" disabled={wishes.busy||wishes.state==="loading"} aria-pressed={saved} onClick={()=>wishes.toggle(id)}>{saved?"♥ ":"♡ "}{wishes.t[saved?2:1]}</button>
          <button type="button" onClick={()=>wishes.share(product)}>{wishes.t[3]}</button>
        </div>
        <h3 style={{fontSize:18,marginBottom:6}}>{labels.about}</h3>
        <p dir="auto" style={{lineHeight:1.65,overflowWrap:"anywhere"}}>{labels.description}</p>
      </div>

      <ProductReviews key={JSON.stringify([id,user?.uid,role])} pid={id} uid={user?.uid}
        admin={role==="admin"||role==="owner"} locale={locale} />

      {recommendations.length > 0 && (
        <section
          aria-labelledby="product-recommendations-title"
          style={{
            marginTop: "10px",
            padding: "20px",
            background: "white"
          }}
        >
          <h3
            id="product-recommendations-title"
            style={{
              margin: "0 0 16px",
              color: "#4a1c1c",
              fontSize: "20px"
            }}
          >
            {t(
              "recommendations.title"
            )}
          </h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(210px,100%), 1fr))",
              gap: "16px"
            }}
          >
            {recommendations.map(
              (
                recommendedProduct
              ) => (
                <ProductCard
                  key={
                    recommendedProduct.id
                  }
                  product={
                    recommendedProduct
                  }
                />
              )
            )}
          </div>
        </section>
      )}

      {isZoomOpen && activePhoto && (
        <div
          role="button"
          tabIndex={0}
          onClick={() => setIsZoomOpen(false)}
          onKeyDown={(event) => {
            if (
              event.key === "Escape" ||
              event.key === "Enter"
            ) {
              setIsZoomOpen(false);
            }
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(0, 0, 0, 0.92)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            cursor: "zoom-out"
          }}
        >
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setIsZoomOpen(false);
            }}
            aria-label={labels.close}
            style={{
              position: "absolute",
              top: "18px",
              right: "18px",
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.45)",
              background: "rgba(0,0,0,0.45)",
              color: "#fff",
              fontSize: "26px",
              lineHeight: 1,
              cursor: "pointer"
            }}
          >
            ×
          </button>

          <ProductPhoto src={activePhoto} alt={product.name} loading="eager"
            onClick={(event) => event.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "900px",
              maxHeight: "90vh",
              objectFit: "contain",
              touchAction: "pinch-zoom"
            }}
          />
        </div>
      )}

      <div style={{position:"fixed",inset:"auto 0 0",display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:10,padding:"12px 12px calc(12px + env(safe-area-inset-bottom))",background:"#fff",boxShadow:"0 -2px 12px #0001",zIndex:100}}>
        <button type="button" disabled={blocked} onClick={add} style={{borderRadius:12,border:"1px solid #742323",padding:10,minHeight:48,background:blocked?"#eee9e4":"#fff9f0",color:blocked?"#625954":"#61201d",fontWeight:700,overflowWrap:"anywhere"}}>{words.add}</button>
        <button type="button" disabled={blocked} onClick={proceed} style={{borderRadius:12,border:0,padding:10,minHeight:48,background:blocked?"#eee9e4":"#742323",color:blocked?"#625954":"white",fontWeight:700,overflowWrap:"anywhere"}}>{FEATURES.checkout?words.buy:labels.cart}</button>
      </div>
    </div>
  );
}
export default ProductDetails;
