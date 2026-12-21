import {useProducts} from "./ProductContext";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { BRAND } from "../config/branding";

const CartContext = createContext(null);
import {cartKey,readCart,saveCart} from "../services/cartAccount.mjs";
import {auth} from "../firebase";

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}

function normalizeProduct(product) {
  return {
    id: product?.id,
    name: product?.name || `${BRAND.name} Saree`,
    price: Number(product?.salePrice || product?.price || 0),
    image:
      product?.image ||
      product?.imageUrl ||
      "",
    stock:
      product?.stock === undefined
        ? null
        : Number(product.stock),
    quantity: 1
  };
}

export function CartProvider({ children, user }) {
  const {products:liveProducts}=useProducts();
  const key = cartKey(auth.app.options.projectId, BRAND.name, user);
  const [cart, setCart] = useState(() => readCart(key));

  useEffect(() => {
    if (key && !saveCart(key,cart)) console.warn("Cart storage unavailable");
  }, [key,cart]);

  function addToCart(product, quantity = 1) {
    if (!key) return;
    if (!product?.id) {
      return;
    }

    const requestedQuantity = Math.max(
      1,
      Math.min(Number(quantity) || 1, 10)
    );

    const normalizedProduct = normalizeProduct(product);

    const hasKnownStock =
      Number.isFinite(normalizedProduct.stock);

    if (
      hasKnownStock &&
      normalizedProduct.stock <= 0
    ) {
      return;
    }

    const initialMaxAllowed =
      hasKnownStock
        ? Math.min(normalizedProduct.stock, 10)
        : 10;

    const safeInitialQuantity = Math.min(
      requestedQuantity,
      initialMaxAllowed
    );

    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) => item.id === product.id
      );

      if (existingItem) {
        return currentCart.map((item) => {
          if (item.id !== product.id) {
            return item;
          }

          const maxAllowed =
            Number.isFinite(item.stock) && item.stock > 0
              ? Math.min(item.stock, 10)
              : 10;

          return {
            ...item,
            quantity: Math.min(
              item.quantity + requestedQuantity,
              maxAllowed
            )
          };
        });
      }

      return [
        ...currentCart,
        {
          ...normalizedProduct,
          quantity: safeInitialQuantity
        }
      ];
    });
  }

  function updateQuantity(productId, quantity) {
    const live=liveProducts.find(p=>p.id===productId);
    if(!live||live.active!==true||
       !Number.isSafeInteger(live.stock)||
       live.stock<=0)return;

    const safeQuantity = Math.max(
      1,
      Math.min(Number(quantity) || 1, 10)
    );

    setCart((currentCart) =>
      currentCart.map((item) => {
        if (item.id !== productId) {
          return item;
        }

        const maxAllowed=Math.min(live.stock,10);

        return {
          ...item,
          quantity: Math.min(safeQuantity, maxAllowed)
        };
      })
    );
  }

  function increaseQuantity(productId) {
    const item = cart.find(
      (cartItem) => cartItem.id === productId
    );

    if (!item) {
      return;
    }

    updateQuantity(productId, item.quantity + 1);
  }

  function decreaseQuantity(productId) {
    const item = cart.find(
      (cartItem) => cartItem.id === productId
    );

    if (!item) {
      return;
    }

    if (item.quantity <= 1) {
      removeFromCart(productId);
      return;
    }

    updateQuantity(productId, item.quantity - 1);
  }

  function removeFromCart(productId) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== productId)
    );
  }

  function clearCart() {
    setCart([]);
  }

  const cartCount = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total + Number(item.quantity || 0),
        0
      ),
    [cart]
  );

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total +
          Number(item.price || 0) *
            Number(item.quantity || 0),
        0
      ),
    [cart]
  );

  const value = {
    canUseCart: Boolean(key),
    cart,
    cartCount,
    subtotal,
    addToCart,
    updateQuantity,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}
