import React, { useState } from "react";
import { X, Plus, Minus, Trash2, ShoppingBag, MessageCircle, ShieldCheck } from "lucide-react";
import { useCart } from "../context/CartContext";
import { BRAND_INFO } from "../data/products";

export default function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, updateQty, removeItem, clearCart, subtotal } =
    useCart();
  const [orderPlaced, setOrderPlaced] = useState(false);

  if (!isCartOpen) return null;

  const freeShippingThreshold = 499;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);

  const handleWhatsAppCheckout = () => {
    const lines = items.map(
      (i, idx) => `${idx + 1}. ${i.name} (${i.variantLabel}) x ${i.qty} = ₹${i.price * i.qty}`
    );
    const message = encodeURIComponent(
      `Hello Ayuvela Ayurveda! I'd like to place an order:\n\n${lines.join(
        "\n"
      )}\n\nSubtotal: ₹${subtotal}\nShipping: ${
        remaining === 0 ? "FREE" : "₹49"
      }\nPlease confirm my order.`
    );
    window.open(`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${message}`, "_blank");
  };

  const handleDemoCheckout = () => {
    setOrderPlaced(true);
    setTimeout(() => {
      clearCart();
      setOrderPlaced(false);
      setIsCartOpen(false);
    }, 2600);
  };

  return (
    <div className="overlay-backdrop" onClick={() => setIsCartOpen(false)}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            padding: "18px 20px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 17 }}>
            <ShoppingBag size={20} color="#1F7A4D" />
            Your Wellness Cart
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            aria-label="Close Cart"
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "var(--surface)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            background: "var(--green-soft)",
            color: "var(--green-dark)",
            padding: "10px 20px",
            fontSize: 13,
            fontWeight: 600,
            textAlign: "center",
          }}
        >
          {remaining === 0
            ? "🎉 You unlocked FREE Pan-India Shipping!"
            : `Add ₹${remaining} more for FREE Pan-India Shipping`}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
          {orderPlaced ? (
            <div style={{ textAlign: "center", padding: "48px 16px" }}>
              <ShieldCheck size={48} color="#1F7A4D" style={{ margin: "0 auto 12px" }} />
              <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 8 }}>
                Order Request Received!
              </h3>
              <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
                Thank you for choosing Ayuvela Ayurveda. Our team will confirm your order shortly.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div style={{ textAlign: "center", padding: "56px 16px", color: "var(--text-muted)" }}>
              <ShoppingBag size={44} style={{ margin: "0 auto 12px", opacity: 0.45 }} />
              <p style={{ fontWeight: 600, marginBottom: 6 }}>Your cart is empty</p>
              <p style={{ fontSize: 13.5 }}>
                Explore our pure Ayurvedic superfoods and herbal oral care products.
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {items.map((item) => (
                <div
                  key={item.key}
                  style={{
                    display: "flex",
                    gap: 12,
                    padding: 12,
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    background: "var(--white)",
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: 70, height: 70, borderRadius: 8, objectFit: "cover" }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8 }}>
                      Pack: {item.variantLabel}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <button
                          onClick={() => updateQty(item.key, -1)}
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 6,
                            background: "var(--surface)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ fontWeight: 700, fontSize: 13.5 }}>{item.qty}</span>
                        <button
                          onClick={() => updateQty(item.key, 1)}
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 6,
                            background: "var(--surface)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <strong style={{ fontSize: 14.5 }}>₹{item.price * item.qty}</strong>
                        <button
                          onClick={() => removeItem(item.key)}
                          aria-label="Remove item"
                          style={{ color: "var(--danger)" }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && !orderPlaced && (
          <div style={{ padding: 20, borderTop: "1px solid var(--border)", background: "var(--cream)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14 }}>
              <span>Subtotal</span>
              <strong>₹{subtotal}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, fontSize: 13.5, color: "var(--text-muted)" }}>
              <span>Shipping</span>
              <span>{remaining === 0 ? "FREE" : "₹49"}</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button className="btn-primary" style={{ width: "100%" }} onClick={handleWhatsAppCheckout}>
                <MessageCircle size={18} />
                Order via WhatsApp ({BRAND_INFO.phone})
              </button>
              <button className="btn-outline" style={{ width: "100%" }} onClick={handleDemoCheckout}>
                Proceed to Online Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
