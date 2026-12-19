import React, { useCallback, useEffect, useRef, useState } from "react";
import { X, Star, CheckCircle2, ShoppingCart, MessageCircle, Send, Leaf } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductsContext";
import { BRAND_INFO } from "../data/products";
import { createProductReview, fetchProductReviews } from "../services/storeApi";

export default function ProductModal({ product, onClose }) {
  const { addToCart } = useCart();
  const { products, refreshProducts } = useProducts();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const reviewsSectionRef = useRef(null);

  const liveProduct = products.find((p) => p.id === product?.id) || product;

  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    reviewerName: "",
    reviewerCity: "",
    rating: 5,
    title: "",
    comment: "",
  });
  const [hoverStar, setHoverStar] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const loadReviews = useCallback(async (productId) => {
    if (!productId) return;
    setLoadingReviews(true);
    try {
      const list = await fetchProductReviews(productId);
      setReviews(list);
    } finally {
      setLoadingReviews(false);
    }
  }, []);

  useEffect(() => {
    setSelectedIdx(0);
    setShowReviewForm(Boolean(product?._openReview));
    setReviewError("");
    setReviewSuccess(false);
    if (product?.id) {
      loadReviews(product.id);
      if (product._openReview) {
        setTimeout(() => {
          reviewsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      }
    } else {
      setReviews([]);
    }
  }, [product?.id, product?._openReview, loadReviews]);

  if (!liveProduct) return null;
  const variants = liveProduct.variants || [];
  const variant = variants[selectedIdx] || variants[0] || { label: "Standard", price: 0, mrp: 0 };

  const reviewCount = loadingReviews ? Number(liveProduct.reviewsCount || 0) : reviews.length;
  const avgRating =
    !loadingReviews && reviews.length > 0
      ? reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length
      : Number(liveProduct.rating || 0);

  const handleWhatsApp = () => {
    const msg = encodeURIComponent(
      `Hello Ayuvela Ayurveda! I want to order ${liveProduct.name} (${variant.label}) priced at ₹${variant.price}.`
    );
    window.open(`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${msg}`, "_blank");
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewError("");
    setSubmittingReview(true);
    try {
      await createProductReview({
        productId: liveProduct.id,
        ...reviewForm,
      });
      setReviewSuccess(true);
      setShowReviewForm(false);
      setReviewForm({
        reviewerName: "",
        reviewerCity: "",
        rating: 5,
        title: "",
        comment: "",
      });
      await Promise.all([loadReviews(liveProduct.id), refreshProducts()]);
    } catch (err) {
      setReviewError(err?.message || "Could not submit review. Please try again.");
    } finally {
      setSubmittingReview(false);
    }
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
            background: "#f3efe8",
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
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 24,
            alignItems: "start",
          }}
        >
          <div
            style={{
              background: "#FBF8EC",
              borderRadius: 14,
              overflow: "hidden",
              border: "1px solid #e5e1d4",
            }}
          >
            {liveProduct.image ? (
              <img
                src={liveProduct.image}
                alt={liveProduct.name}
                style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover" }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  aspectRatio: "1/1",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#3D5F39",
                  gap: 8,
                  fontWeight: 700,
                }}
              >
                <Leaf size={44} />
                <span>{liveProduct.name}</span>
              </div>
            )}
          </div>

          <div>
            <span
              style={{
                display: "inline-block",
                fontSize: 11.5,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: 0.8,
                color: "#3D5F39",
                marginBottom: 4,
              }}
            >
              {liveProduct.categoryLabel}
            </span>
            <h2 style={{ fontSize: 23, fontWeight: 800, marginBottom: 8, color: "#111827" }}>
              {liveProduct.name}
            </h2>

            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                {Array.from({ length: 5 }).map((_, i) => {
                  const filled = reviewCount > 0 && i < Math.round(avgRating);
                  return (
                    <Star
                      key={i}
                      size={15}
                      fill={filled ? "#C9A24D" : "none"}
                      color={filled ? "#C9A24D" : "#9ca3af"}
                    />
                  );
                })}
              </div>
              {reviewCount > 0 ? (
                <>
                  <strong style={{ color: "#111827" }}>{avgRating.toFixed(1)}</strong>
                  <span style={{ color: "#525252" }}>
                    ({reviewCount.toLocaleString()} customer review{reviewCount === 1 ? "" : "s"})
                  </span>
                </>
              ) : (
                <span style={{ color: "#525252" }}>No customer reviews yet</span>
              )}
            </div>

            <p style={{ fontSize: 14, color: "#525252", marginBottom: 16 }}>{liveProduct.shortDesc}</p>

            {variants.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>Select Pack Size:</div>
                <div className="variant-row">
                  {variants.map((v, idx) => (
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
            )}

            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 16 }}>
              <span style={{ fontSize: 24, fontWeight: 900, color: "#1B2E04" }}>₹{variant.price}</span>
              {variant.mrp > variant.price && (
                <span style={{ fontSize: 14, color: "#9ca3af", textDecoration: "line-through" }}>
                  ₹{variant.mrp}
                </span>
              )}
              <span style={{ fontSize: 12.5, fontWeight: 700, color: "#2f7d3a" }}>
                Inclusive of all taxes
              </span>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}>
              <button
                className="btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  addToCart(liveProduct, variant);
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
                background: "#FBF8EC",
                borderRadius: 12,
                padding: 14,
                fontSize: 13.5,
                border: "1px solid #e5e1d4",
              }}
            >
              {liveProduct.benefits?.length > 0 && (
                <>
                  <strong style={{ display: "block", marginBottom: 8 }}>Key Benefits:</strong>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
                    {liveProduct.benefits.map((b) => (
                      <li key={b} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <CheckCircle2 size={15} color="#2f7d3a" style={{ flexShrink: 0 }} />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {liveProduct.ingredients?.length > 0 && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #e5e1d4" }}>
                  <strong>Ingredients:</strong> {liveProduct.ingredients.join(", ")}
                </div>
              )}
              {liveProduct.usage && (
                <div style={{ marginTop: 6 }}>
                  <strong>How to Use:</strong> {liveProduct.usage}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Customer Ratings & Reviews Section */}
        <div
          ref={reviewsSectionRef}
          style={{ marginTop: 26, paddingTop: 20, borderTop: "1px solid #e5e1d4" }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: "#1B2E04" }}>
                Customer Ratings &amp; Reviews ({reviews.length})
              </h3>
              <p style={{ fontSize: 12.5, color: "#525252" }}>
                Share your experience with {liveProduct.name}
              </p>
            </div>
            <button
              type="button"
              className="btn-sage-outline-pill"
              style={{ padding: "7px 16px", fontSize: 13 }}
              onClick={() => {
                setShowReviewForm((v) => !v);
                setReviewSuccess(false);
              }}
            >
              {showReviewForm ? "Cancel" : "Write a Review / Rate"}
            </button>
          </div>

          {reviewSuccess && (
            <div
              style={{
                background: "#DCFCE7",
                color: "#166534",
                borderRadius: 10,
                padding: "10px 14px",
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              Thank you! Your rating &amp; review has been published.
            </div>
          )}

          {showReviewForm && (
            <form
              onSubmit={handleSubmitReview}
              style={{
                background: "#FBF8EC",
                border: "1px solid #e5e1d4",
                borderRadius: 12,
                padding: 16,
                marginBottom: 16,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {reviewError && (
                <div style={{ color: "#b91c1c", fontSize: 12.5, fontWeight: 600 }}>
                  {reviewError}
                </div>
              )}

              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                  Your Rating *
                </label>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverStar || reviewForm.rating);
                    return (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverStar(star)}
                        onMouseLeave={() => setHoverStar(0)}
                        onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                        aria-label={`Rate ${star} star`}
                        style={{ padding: 2 }}
                      >
                        <Star
                          size={22}
                          fill={active ? "#FFDE4B" : "none"}
                          color={active ? "#C9A24D" : "#9ca3af"}
                        />
                      </button>
                    );
                  })}
                  <span style={{ fontSize: 12.5, fontWeight: 700, marginLeft: 6 }}>
                    {reviewForm.rating} / 5
                  </span>
                </div>
              </div>

              <div className="form-row-2">
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="Your Name *"
                  value={reviewForm.reviewerName}
                  onChange={(e) => setReviewForm({ ...reviewForm, reviewerName: e.target.value })}
                />
                <input
                  type="text"
                  className="form-input"
                  placeholder="City (Optional)"
                  value={reviewForm.reviewerCity}
                  onChange={(e) => setReviewForm({ ...reviewForm, reviewerCity: e.target.value })}
                />
              </div>

              <input
                type="text"
                className="form-input"
                placeholder="Review Headline (Optional)"
                value={reviewForm.title}
                onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
              />

              <textarea
                rows={3}
                required
                className="form-input"
                placeholder="Write your feedback about this product *"
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              />

              <button type="submit" disabled={submittingReview} className="btn-sage-pill" style={{ alignSelf: "flex-start" }}>
                <Send size={14} /> {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          )}

          {loadingReviews ? (
            <p style={{ fontSize: 13, color: "#6b7280" }}>Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <p style={{ fontSize: 13.5, color: "#6b7280" }}>
              No customer reviews yet. Be the first to rate {liveProduct.name}!
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  style={{
                    background: "#F9FAFB",
                    border: "1px solid #e5e7eb",
                    borderRadius: 10,
                    padding: 12,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ display: "flex", gap: 2 }}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={13}
                            fill={i < rev.rating ? "#84CC16" : "none"}
                            color={i < rev.rating ? "#84CC16" : "#d1d5db"}
                          />
                        ))}
                      </div>
                      {rev.title && <strong style={{ fontSize: 13 }}>{rev.title}</strong>}
                    </div>
                    <span style={{ fontSize: 11.5, color: "#6b7280" }}>
                      {rev.created_at ? new Date(rev.created_at).toLocaleDateString("en-IN") : ""}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: "#374151", marginBottom: 4 }}>{rev.comment}</p>
                  <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>
                    — {rev.reviewer_name}
                    {rev.reviewer_city ? `, ${rev.reviewer_city}` : ""}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
