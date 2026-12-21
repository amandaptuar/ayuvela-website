import React, { createContext, useContext, useEffect, useState } from "react";
import { calcOrderTotals } from "../utils/storeHelpers";

const CartContext = createContext(null);
const CART_STORAGE_KEY = "ayuvela_cart_v1";

function loadStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadStoredCart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const addToCart = (product, variant, qty = 1) => {
    if (!product || !variant) return;
    const safeQty = Math.max(1, Number(qty) || 1);
    setItems((prev) => {
      const key = `${product.id}-${variant.label}`;
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + safeQty } : i));
      }
      return [
        ...prev,
        {
          key,
          id: product.id,
          name: product.name,
          variantLabel: variant.label,
          price: Math.max(0, Number(variant.price || 0)),
          mrp: Math.max(0, Number(variant.mrp || variant.price || 0)),
          image: variant.image || product.image || "",
          qty: safeQty,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const updateQty = (key, delta) => {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => setItems([]);

  const totalCount = items.reduce((sum, i) => sum + i.qty, 0);
  const { subtotal, shippingFee, totalAmount } = calcOrderTotals(items);

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
        totalCount,
        subtotal,
        shippingFee,
        totalAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
