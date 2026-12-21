import {useWish} from "../context/WishContext";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaHeart,
  FaRegHeart,
  FaShoppingBag,
  FaEye,
  FaShareAlt
} from "react-icons/fa";

import { useCart } from "../context/CartContext";
import { shopLabels } from "../services/shopLabels.mjs";
import { useLocale } from "../context/LocaleContext";
import "./ProductCard.css";
import { BRAND } from "../config/branding";

import { cardSource, imageLabel } from "../services/mobileText.mjs";

function CardPhoto({src,name,locale}) {
  const [failed,setFailed]=useState(false);
  if(!src || failed) return (
    <div className="av-card-placeholder" role="img" aria-label={name+" · "+imageLabel(locale)}>
      <strong>{BRAND.name}</strong>
      <span>{imageLabel(locale)}</span>
    </div>
  );
  return <img src={src} alt={name} loading="lazy" decoding="async"
    onError={()=>setFailed(true)} className="premium-product-card__image" />;
}

function getSafePrice(value) {
  const price = Number(value);
  return Number.isFinite(price) && price > 0 ? price : 0;
}

import {details,purchaseState} from "../services/productState.mjs";
export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { locale } = useLocale();
  const words = shopLabels(locale);
  const { addToCart, canUseCart } = useCart();

  const wishes=useWish();
  const isWishlisted=wishes.ids.has(product?.id);
  const [added, setAdded] = useState(false);

  const productName = product?.name?.trim() || `${BRAND.name} Saree`;
  const category = product?.category?.trim() || "Saree";

  const originalPrice = getSafePrice(
    product?.originalPrice || product?.mrp || product?.price
  );

  const sellingPrice = getSafePrice(
    product?.salePrice || product?.price
  );

  const stock =
    product?.stock === undefined || product?.stock === null
      ? null
      : Number(product.stock);

  const discountPercentage = useMemo(() => {
    if (
      originalPrice > 0 &&
      sellingPrice > 0 &&
      originalPrice > sellingPrice
    ) {
      return Math.round(
        ((originalPrice - sellingPrice) / originalPrice) * 100
      );
    }

    return 0;
  }, [originalPrice, sellingPrice]);

  const state=purchaseState(product);
  const isOutOfStock=state!=="available";
  const reason=state==="empty"?words.empty:details(locale,product)[state];

  const photo=cardSource(product);

  function handleOpenProduct() {
    if (product?.id) {
      navigate(`/product/${encodeURIComponent(product.id)}`);
    }
  }

  function handleWishlist(event) {
    event.stopPropagation();
    wishes.toggle(product.id);
  }
  function handleShare(event) {
    event.stopPropagation();
    wishes.share(product);
  }

  function handleAddToCart(event) {
    event.stopPropagation();

    if (!product?.id || isOutOfStock) {
      return;
    }

    if (!canUseCart) { navigate("/login"); return; }
    addToCart(product);
    setAdded(true);

    window.setTimeout(() => {
      setAdded(false);
    }, 1200);
  }

  return (
    <article
      className="premium-product-card"
      onClick={handleOpenProduct}
    >
      <div className="premium-product-card__media">
        <CardPhoto key={photo} src={photo} name={productName} locale={locale} />
        <div className="premium-product-card__badges">
          {discountPercentage > 0 ? (
            <span className="premium-product-card__badge premium-product-card__badge--discount">
              {discountPercentage}% {words.off}
            </span>
          ) : null}

          {product?.isNew ? (
            <span className="premium-product-card__badge premium-product-card__badge--new">
              {words.fresh}
            </span>
          ) : null}
        </div>

        <div className="premium-product-card__actions">
          <button
            type="button"
            onClick={handleWishlist}
            aria-pressed={isWishlisted}
            aria-label={wishes.t[isWishlisted?2:1]}
            disabled={!product?.id||wishes.busy||wishes.state==="loading"}
          >
            {isWishlisted ? <FaHeart /> : <FaRegHeart />}
          </button>

          <button
            type="button"
            onClick={handleShare}
            disabled={!product?.id} aria-label={wishes.t[3]}
          >
            <FaShareAlt />
          </button>
        </div>

        <button
          type="button"
          className="premium-product-card__quick-view"
          onClick={(event) => {
            event.stopPropagation();
            handleOpenProduct();
          }}
        >
          <FaEye />
          Quick View
        </button>
      </div>

      <div className="premium-product-card__body">
        <p className="premium-product-card__category">
          {category}
        </p>

        <h3 className="premium-product-card__title">
          {productName}
        </h3>

        <div className="premium-product-card__stock">
          {isOutOfStock ? (
            <span className="premium-product-card__stock--out">
              {reason}
            </span>
          ) : stock !== null && Number.isFinite(stock) ? (
            <span>
              {stock <= 5 ? words.low(stock) : words.available}
            </span>
          ) : (
            <span>{words.unknown}</span>
          )}
        </div>

        <div className="premium-product-card__pricing">
          <strong>
            ₹{sellingPrice.toLocaleString("en-IN")}
          </strong>

          {originalPrice > sellingPrice ? (
            <del>
              ₹{originalPrice.toLocaleString("en-IN")}
            </del>
          ) : null}
        </div>

        <button
          type="button"
          className={`premium-product-card__cart-button ${
            added
              ? "premium-product-card__cart-button--added"
              : ""
          }`}
          disabled={!product?.id || isOutOfStock}
          onClick={handleAddToCart} style={{whiteSpace:"normal",overflowWrap:"anywhere",lineHeight:1.4,height:"auto",padding:"8px 4px"}}
        >
          <FaShoppingBag />
          {isOutOfStock
            ? reason
            : added
              ? words.added
              : words.add}
        </button>
      </div>
    </article>
  );
}
