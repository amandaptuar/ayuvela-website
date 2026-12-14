import React, { useState } from "react";
import { Star, ShoppingBag, MessageCircle } from "lucide-react";
import { useCart } from "../context/CartContext";
import { BRAND_INFO } from "../data/products";

export default function ProductCard({ product, onOpenDetail }) {
  const { addToCart } = useCart();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const variant = product.variants[selectedIdx];
  const discountPct = Math.round(((variant.mrp - variant.price) / variant.mrp) * 100);

  const handleWhatsAppOrder = (e) => {
    e.stopPropagation();
    const msg = encodeURIComponent(
      `Hello Ayuvela Ayurveda! I would like to order:\n• ${product.name} (${variant.label}) - ₹${variant.price}\nPlease share payment & delivery details.`
    );
    window.open(`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${msg}`, "_blank");
  };

  return (
    <article className="ayuvya-product-card">
      <div className="ayuvya-card-img-box" onClick={() => onOpenDetail(product)}>
        <img src={product.image} alt={product.name} loading="lazy" />
        {discountPct > 0 && (
          <span className="ayuvya-off-circle">
            <span style={{ fontSize: 13, fontWeight: 800 }}>{discountPct}%</span>
            <span style={{ fontSize: 9.5, fontWeight: 700 }}>OFF</span>
          </span>
        )}
      </div>

      <div className="ayuvya-card-body">
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={13} fill="#111111" color="#111111" />
            ))}
          </div>
          <span style={{ fontSize: 12.5, color: "#374151", fontWeight: 500 }}>
            {product.reviewsCount.toLocaleString()} Reviews
          </span>
        </div>

        <h3
          onClick={() => onOpenDetail(product)}
          style={{
            fontSize: 16,
            fontWeight: 800,
            lineHeight: 1.3,
            color: "#111827",
            cursor: "pointer",
          }}
        >
          {product.name}
        </h3>

        <p
          style={{
            fontSize: 13,
            color: "#4b5563",
            lineHeight: 1.4,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {product.shortDesc}
        </p>

        <div className="variant-row">
          {product.variants.map((v, idx) => (
            <button
              key={v.label}
              type="button"
              className={`variant-pill ${idx === selectedIdx ? "active" : ""}`}
              onClick={() => setSelectedIdx(idx)}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: "auto" }}>
          <span style={{ fontSize: 14.5, color: "#A1A1A1", textDecoration: "line-through" }}>
            ₹{variant.mrp}
          </span>
          <span style={{ fontSize: 18.5, fontWeight: 800, color: "#1A1A1A" }}>₹{variant.price}</span>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <button
            type="button"
            className="ayuvya-shop-btn"
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
            onClick={() => addToCart(product, variant)}
          >
            <ShoppingBag size={14} />
            Shop Now
          </button>
          <button
            type="button"
            onClick={handleWhatsAppOrder}
            title="Order via WhatsApp"
            style={{
              width: 40,
              flexShrink: 0,
              borderRadius: 999,
              border: "1px solid #3D5F39",
              color: "#3D5F39",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MessageCircle size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
