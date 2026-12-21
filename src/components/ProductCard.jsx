import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, ShoppingBag, MessageCircle, Leaf } from "lucide-react";
import { useCart } from "../context/CartContext";
import { BRAND_INFO } from "../data/products";
import { calcDiscountPct } from "../utils/storeHelpers";

export default function ProductCard({ product, onOpenDetail }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const variants = product.variants || [];
  const variant = variants[selectedIdx] || variants[0] || { label: "Standard", price: 0, mrp: 0 };
  const displayImage = variant.image || product.image;
  const discountPct = calcDiscountPct(variant.mrp, variant.price);
  const detailPath = `/products/${encodeURIComponent(product.slug || product.id)}`;

  const openProductPage = (hash = "") => {
    if (onOpenDetail) {
      onOpenDetail(hash ? { ...product, _openReview: true } : product);
      return;
    }
    navigate(`${detailPath}${hash}`);
  };

  const handleWhatsAppOrder = (e) => {
    e.stopPropagation();
    const msg = encodeURIComponent(
      `Hello Ayuvela Ayurveda! I would like to order:\n• ${product.name} (${variant.label}) - ₹${variant.price}\nPlease share payment & delivery details.`
    );
    window.open(`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${msg}`, "_blank");
  };

  return (
    <article className="ayuvya-product-card">
      <div className="ayuvya-card-img-box" onClick={() => openProductPage()}>
        {displayImage ? (
          <img src={displayImage} alt={product.name} loading="lazy" />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              color: "#3D5F39",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <Leaf size={36} />
            <span>Ayuvela Ayurveda</span>
          </div>
        )}
        {discountPct > 0 && (
          <span className="ayuvya-off-circle">
            <span style={{ fontSize: 13, fontWeight: 800 }}>{discountPct}%</span>
            <span style={{ fontSize: 9.5, fontWeight: 700 }}>OFF</span>
          </span>
        )}
      </div>

      <div className="ayuvya-card-body">
        <div
          onClick={() => openProductPage("#reviews")}
          style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", cursor: "pointer" }}
          title="View or write a review for this product"
        >
          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            {Array.from({ length: 5 }).map((_, i) => {
              const hasReviews = (product.reviewsCount || 0) > 0;
              const filled = hasReviews && i < Math.round(Number(product.rating || 0));
              return (
                <Star
                  key={i}
                  size={13}
                  fill={filled ? "#111111" : "none"}
                  color={filled ? "#111111" : "#9ca3af"}
                />
              );
            })}
          </div>
          {(product.reviewsCount || 0) > 0 ? (
            <>
              <span style={{ fontSize: 12.5, color: "#111827", fontWeight: 700 }}>
                {Number(product.rating || 0).toFixed(1)}
              </span>
              <span style={{ fontSize: 12, color: "#4b5563", fontWeight: 500 }}>
                ({product.reviewsCount.toLocaleString()} Reviews)
              </span>
            </>
          ) : (
            <span style={{ fontSize: 12, color: "#3D5F39", fontWeight: 600 }}>
              Be first to rate &amp; review
            </span>
          )}
        </div>

        <h3
          onClick={() => openProductPage()}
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
