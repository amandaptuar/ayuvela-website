import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Leaf,
  MessageCircle,
  Minus,
  Plus,
  Send,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductsContext";
import { BRAND_INFO } from "../data/products";
import { calcDiscountPct, FREE_SHIPPING_THRESHOLD } from "../utils/storeHelpers";
import { createProductReview, fetchProductReviews } from "../services/storeApi";
import ProductCard from "../components/ProductCard";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { hash } = useLocation();
  const { products, loading, refreshProducts } = useProducts();
  const { addToCart } = useCart();

  const product = useMemo(
    () =>
      products.find(
        (p) =>
          p.slug === slug ||
          String(p.id) === String(slug)
      ) || null,
    [products, slug]
  );

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [activeImageSrc, setActiveImageSrc] = useState("");
  const reviewsRef = useRef(null);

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

  const isDbBacked = Boolean(product?.id && UUID_REGEX.test(String(product.id)));

  const galleryItems = useMemo(() => {
    if (!product) return [];
    const items = [];
    const seen = new Set();
    const pushItem = (label, src) => {
      if (src && !seen.has(src)) {
        seen.add(src);
        items.push({ label, src });
      }
    };
    pushItem("Product", product.image);
    for (const v of product.variants || []) {
      if (v.image) pushItem(v.label, v.image);
    }
    for (const g of product.gallery || []) {
      if (typeof g === "string") pushItem("View", g);
      else if (g?.src) pushItem(g.label || "View", g.src);
    }
    return items;
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter(
      (p) => p.id !== product.id && p.category === product.category
    );
    const others = products.filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [products, product]);

  const loadReviews = useCallback(async (productId) => {
    if (!productId || !UUID_REGEX.test(String(productId))) {
      setReviews([]);
      return;
    }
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
    setQty(1);
    setActiveImageSrc(product?.image || "");
    setReviewError("");
    setReviewSuccess(false);
    if (hash === "#reviews") {
      setShowReviewForm(true);
      setTimeout(() => {
        reviewsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } else {
      setShowReviewForm(false);
    }
    if (product?.id) {
      loadReviews(product.id);
    } else {
      setReviews([]);
    }
  }, [product?.id, product?.image, hash, loadReviews]);

  if (loading && !product) {
    return (
      <section className="pdp-section">
        <div className="container" style={{ textAlign: "center", padding: "64px 16px", color: "#525252" }}>
          Loading product details...
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="pdp-section">
        <div className="container">
          <div
            style={{
              background: "#FBF8EC",
              border: "1px solid #e5e1d4",
              borderRadius: 20,
              padding: "56px 20px",
              textAlign: "center",
            }}
          >
            <h1 style={{ fontSize: 24, fontWeight: 800, color: "#1B2E04", marginBottom: 8 }}>
              Product Not Found
            </h1>
            <p style={{ fontSize: 14.5, color: "#525252", marginBottom: 20 }}>
              The product you are looking for could not be found or is no longer available.
            </p>
            <Link to="/products" className="btn-sage-pill">
              <ArrowLeft size={16} /> Browse All Products
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const variants = product.variants || [];
  const variant = variants[selectedIdx] || variants[0] || { label: "Standard", price: 0, mrp: 0 };
  const mainPhoto = activeImageSrc || variant.image || product.image;
  const discountPct = calcDiscountPct(variant.mrp, variant.price);
  const usageLines = String(product.usage || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const reviewCount = loadingReviews ? Number(product.reviewsCount || 0) : reviews.length;
  const avgRating =
    !loadingReviews && reviews.length > 0
      ? reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length
      : Number(product.rating || 0);

  const handleVariantSelect = (idx) => {
    setSelectedIdx(idx);
    const chosen = variants[idx];
    if (chosen?.image) {
      setActiveImageSrc(chosen.image);
    }
  };

  const handleWhatsApp = () => {
    const msg = encodeURIComponent(
      `Hello Ayuvela Ayurveda! I want to order:\n• ${product.name} (${variant.label}) x ${qty} — ₹${variant.price * qty}\nPlease share payment & delivery details.`
    );
    window.open(`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${msg}`, "_blank");
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isDbBacked) {
      setReviewError("Please sync catalog products to Supabase in Admin to enable saving live customer reviews.");
      return;
    }
    setReviewError("");
    setSubmittingReview(true);
    try {
      await createProductReview({
        productId: product.id,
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
      await Promise.all([loadReviews(product.id), refreshProducts()]);
    } catch (err) {
      setReviewError(err?.message || "Could not submit review. Please try again.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <section className="pdp-section">
      <div className="container">
        {/* Breadcrumb Row */}
        <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <Link to="/products">Products</Link>
          <ChevronRight size={14} />
          <Link to={`/products?category=${encodeURIComponent(product.category)}`}>
            {product.categoryLabel}
          </Link>
          <ChevronRight size={14} />
          <span>{product.name}</span>
        </nav>

        {/* Main 2-Column Hero Product Area */}
        <div className="pdp-grid">
          {/* Left Column: Sticky Image Gallery */}
          <div className="pdp-gallery-col">
            <div className="pdp-main-img-box">
              {mainPhoto ? (
                <img src={mainPhoto} alt={product.name} />
              ) : (
                <div className="pdp-img-fallback">
                  <Leaf size={52} />
                  <span>{product.name}</span>
                </div>
              )}
              {discountPct > 0 && (
                <span className="ayuvya-off-circle pdp-discount-badge">
                  <span style={{ fontSize: 14, fontWeight: 800 }}>{discountPct}%</span>
                  <span style={{ fontSize: 10, fontWeight: 700 }}>OFF</span>
                </span>
              )}
            </div>

            {galleryItems.length > 1 && (
              <div className="pdp-thumb-strip" role="list" aria-label="Product gallery">
                {galleryItems.map((g) => {
                  const isActive = g.src === mainPhoto;
                  return (
                    <button
                      key={g.src}
                      type="button"
                      className={`pdp-thumb-btn ${isActive ? "active" : ""}`}
                      onClick={() => setActiveImageSrc(g.src)}
                    >
                      <img src={g.src} alt={g.label} />
                      <span>{g.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Product Info, Variants & Actions */}
          <div className="pdp-info-col">
            <div className="pdp-badges-row">
              <Link
                to={`/products?category=${encodeURIComponent(product.category)}`}
                className="pdp-cat-chip"
              >
                {product.categoryLabel}
              </Link>
              {product.badge && <span className="pdp-spec-chip">{product.badge}</span>}
            </div>

            <h1 className="pdp-title">{product.name}</h1>

            <button
              type="button"
              className="pdp-rating-link"
              onClick={() => {
                setShowReviewForm(true);
                reviewsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                {Array.from({ length: 5 }).map((_, i) => {
                  const filled = reviewCount > 0 && i < Math.round(avgRating);
                  return (
                    <Star
                      key={i}
                      size={16}
                      fill={filled ? "#C9A24D" : "none"}
                      color={filled ? "#C9A24D" : "#9ca3af"}
                    />
                  );
                })}
              </span>
              {reviewCount > 0 ? (
                <>
                  <strong>{avgRating.toFixed(1)}</strong>
                  <span>
                    ({reviewCount} customer review{reviewCount === 1 ? "" : "s"})
                  </span>
                </>
              ) : (
                <span style={{ color: "#3D5F39", fontWeight: 700 }}>
                  No customer reviews yet • Write a Review
                </span>
              )}
            </button>

            <p className="pdp-short-desc">{product.shortDesc}</p>

            {/* Price Box */}
            <div className="pdp-price-box">
              <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                <span className="pdp-price-now">₹{variant.price}</span>
                {variant.mrp > variant.price && (
                  <span className="pdp-price-mrp">MRP ₹{variant.mrp}</span>
                )}
                {discountPct > 0 && (
                  <span className="pdp-save-pill">Save {discountPct}%</span>
                )}
              </div>
              <div className="pdp-tax-note">
                Inclusive of all taxes •{" "}
                {variant.price >= FREE_SHIPPING_THRESHOLD
                  ? "Eligible for FREE Shipping"
                  : `Free shipping on orders ₹${FREE_SHIPPING_THRESHOLD}+`}
              </div>
            </div>

            {/* Pack Size Selector */}
            {variants.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#1B2E04", marginBottom: 8 }}>
                  Select Pack Size:
                </div>
                <div className="variant-row">
                  {variants.map((v, idx) => (
                    <button
                      key={v.label}
                      type="button"
                      className={`variant-pill pdp-variant-pill ${idx === selectedIdx ? "active" : ""}`}
                      onClick={() => handleVariantSelect(idx)}
                    >
                      {v.label} — ₹{v.price}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + Cart & WhatsApp Actions */}
            <div className="pdp-cta-row">
              <div className="pdp-qty-box" aria-label="Quantity selector">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                className="btn-primary pdp-add-btn"
                onClick={() => addToCart(product, variant, qty)}
              >
                <ShoppingCart size={18} />
                Add to Cart — ₹{variant.price * qty}
              </button>

              <button
                type="button"
                className="btn-outline pdp-wa-btn"
                onClick={handleWhatsApp}
              >
                <MessageCircle size={18} />
                Order on WhatsApp
              </button>
            </div>

            {/* Quick Trust Highlights */}
            <div className="pdp-trust-strip">
              <div>
                <Leaf size={16} color="#2f7d3a" />
                <span>100% Pure Herbal</span>
              </div>
              <div>
                <ShieldCheck size={16} color="#2f7d3a" />
                <span>Honest Ingredients</span>
              </div>
              <div>
                <Truck size={16} color="#2f7d3a" />
                <span>Pan-India Delivery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full Product Details: Key Benefits, Ingredients & Directions for Use */}
        <div className="pdp-details-grid">
          <div className="pdp-detail-card">
            <h2>
              <CheckCircle2 size={18} color="#2f7d3a" />
              Key Benefits
            </h2>
            {product.benefits?.length > 0 ? (
              <ul className="pdp-benefits-list">
                {product.benefits.map((b) => (
                  <li key={b}>
                    <CheckCircle2 size={16} color="#2f7d3a" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="pdp-muted-copy">Formulated with authentic Ayurvedic ingredients.</p>
            )}
          </div>

          <div className="pdp-detail-card">
            <h2>
              <Leaf size={18} color="#2f7d3a" />
              Pure Ingredients
            </h2>
            {product.ingredients?.length > 0 ? (
              <div className="pdp-ingredients-wrap">
                {product.ingredients.map((ing) => (
                  <span key={ing} className="pdp-ingredient-pill">
                    {ing}
                  </span>
                ))}
              </div>
            ) : (
              <p className="pdp-muted-copy">Clean herbal formulation.</p>
            )}
          </div>

          <div className="pdp-detail-card pdp-directions-card">
            <h2>
              <BookOpen size={18} color="#1B2E04" />
              Directions for Use
            </h2>
            {usageLines.length > 0 ? (
              <div className="pdp-steps-list">
                {usageLines.map((line, i) => (
                  <div key={i} className="pdp-step-item">
                    <span className="pdp-step-num">{i + 1}</span>
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="pdp-muted-copy">Use daily as directed on the label.</p>
            )}
          </div>
        </div>

        {/* Customer Ratings & Reviews Section */}
        <div id="reviews" ref={reviewsRef} className="pdp-reviews-card">
          <div className="pdp-reviews-header">
            <div>
              <h2>Customer Ratings &amp; Reviews ({reviews.length})</h2>
              <p>
                Verified customer feedback for <strong>{product.name}</strong>
              </p>
            </div>
            <button
              type="button"
              className="btn-sage-pill"
              onClick={() => {
                setShowReviewForm((v) => !v);
                setReviewSuccess(false);
              }}
            >
              {showReviewForm ? "Cancel" : "Write a Review / Rate"}
            </button>
          </div>

          {reviewSuccess && (
            <div className="pdp-review-alert success">
              Thank you! Your rating &amp; review for {product.name} has been published.
            </div>
          )}

          {showReviewForm && (
            <form onSubmit={handleSubmitReview} className="pdp-review-form">
              {reviewError && <div className="pdp-review-alert error">{reviewError}</div>}

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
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
                          size={24}
                          fill={active ? "#FFDE4B" : "none"}
                          color={active ? "#C9A24D" : "#9ca3af"}
                        />
                      </button>
                    );
                  })}
                  <span style={{ fontSize: 13, fontWeight: 700, marginLeft: 8 }}>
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
                placeholder={`Write your feedback about ${product.name} *`}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              />

              <button type="submit" disabled={submittingReview} className="btn-sage-pill" style={{ alignSelf: "flex-start" }}>
                <Send size={14} /> {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          )}

          {loadingReviews ? (
            <p className="pdp-muted-copy">Loading customer reviews...</p>
          ) : reviews.length === 0 ? (
            <p className="pdp-muted-copy">
              No customer reviews yet. Be the first to rate and review {product.name}!
            </p>
          ) : (
            <div className="pdp-reviews-list">
              {reviews.map((rev) => (
                <div key={rev.id} className="pdp-review-item">
                  <div className="pdp-review-item-head">
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <div style={{ display: "flex", gap: 2 }}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            fill={i < rev.rating ? "#84CC16" : "none"}
                            color={i < rev.rating ? "#84CC16" : "#d1d5db"}
                          />
                        ))}
                      </div>
                      {rev.title && <strong style={{ fontSize: 13.5 }}>{rev.title}</strong>}
                    </div>
                    <span style={{ fontSize: 12, color: "#6b7280" }}>
                      {rev.created_at ? new Date(rev.created_at).toLocaleDateString("en-IN") : ""}
                    </span>
                  </div>
                  <p style={{ fontSize: 13.5, color: "#374151", marginBottom: 6 }}>{rev.comment}</p>
                  <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>
                    — {rev.reviewer_name}
                    {rev.reviewer_city ? `, ${rev.reviewer_city}` : ""}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div style={{ marginTop: 42 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10,
                marginBottom: 20,
              }}
            >
              <h2 style={{ fontSize: "clamp(20px, 2.4vw, 26px)", fontWeight: 800, color: "#1B2E04" }}>
                Explore More Ayurvedic Products
              </h2>
              <Link to="/products" style={{ fontSize: 13.5, fontWeight: 700, color: "#3D5F39" }}>
                View All Products &rarr;
              </Link>
            </div>
            <div className="products-grid-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
