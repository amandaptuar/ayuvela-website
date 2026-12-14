import React, { useState } from "react";
import { X, Star, CheckCircle2, ShoppingCart, MessageCircle } from "lucide-react";
import { useCart } from "../context/CartContext";
import { BRAND_INFO } from "../data/products";

export default function ProductModal({ product, onClose }) {
  const { addToCart } = useCart();
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (!product) return null;
  const variant = product.variants[selectedIdx];

  const handleWhatsApp = () => {
    const msg = encodeURIComponent(
      `Hello Ayuvela Ayurveda! I want to order ${product.name} (${variant.label}) priced at ₹${variant.price}.`
    );
    window.open(`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${msg}`, "_blank");
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          aria-label="Close product details"
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "var(--surface)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <X size={20} />
        </button>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 28,
            alignItems: "start",
          }}
        >
          <div
            style={{
              background: "var(--cream)",
              borderRadius: "var(--radius-md)",
              overflow: "hidden",
              border: "1px solid var(--border)",
            }}
          >
            <img src={product.image} alt={product.name} style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover" }} />
          </div>

          <div>
            <span className="section-eyebrow">{product.categoryLabel}</span>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>{product.name}</h2>

            <div className="product-rating" style={{ marginBottom: 14 }}>
              <Star size={15} fill="#C9A24D" color="#C9A24D" />
              <strong style={{ color: "var(--text-dark)" }}>{product.rating}</strong>
              <span>({product.reviewsCount.toLocaleString()} verified reviews)</span>
            </div>

            <p style={{ fontSize: 14.5, color: "var(--text-muted)", marginBottom: 16 }}>
              {product.shortDesc}
            </p>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>Select Pack Size:</div>
              <div className="variant-row" style={{ marginBottom: 0 }}>
                {product.variants.map((v, idx) => (
                  <button
                    key={v.label}
                    type="button"
                    className={`variant-pill ${idx === selectedIdx ? "active" : ""}`}
                    onClick={() => setSelectedIdx(idx)}
                  >
                    {v.label} — ₹{v.price}
                  </button>
                ))}
              </div>
            </div>

            <div className="price-row" style={{ marginBottom: 16 }}>
              <span className="price-current" style={{ fontSize: 24 }}>₹{variant.price}</span>
              <span className="price-mrp">₹{variant.mrp}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--green-primary)" }}>
                Inclusive of all taxes
              </span>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
              <button
                className="btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  addToCart(product, variant);
                  onClose();
                }}
              >
                <ShoppingCart size={17} />
                Add to Cart
              </button>
              <button className="btn-outline" onClick={handleWhatsApp}>
                <MessageCircle size={17} />
                WhatsApp Order
              </button>
            </div>

            <div
              style={{
                background: "var(--surface)",
                borderRadius: 12,
                padding: 14,
                fontSize: 13.5,
              }}
            >
              <strong style={{ display: "block", marginBottom: 8 }}>Key Benefits:</strong>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
                {product.benefits.map((b) => (
                  <li key={b} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <CheckCircle2 size={15} color="#1F7A4D" style={{ flexShrink: 0 }} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--border)" }}>
                <strong>Ingredients:</strong> {product.ingredients.join(", ")}
              </div>
              <div style={{ marginTop: 6 }}>
                <strong>How to Use:</strong> {product.usage}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
