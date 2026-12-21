import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Leaf,
  Award,
  HeartHandshake,
  ArrowRight,
  Star,
  PlayCircle,
} from "lucide-react";
import { useProducts } from "../context/ProductsContext";
import { FEATURED_REVIEWS, STORE_VIDEOS } from "../data/products";
import { fetchRecentApprovedReviews } from "../services/storeApi";
import ProductCard from "../components/ProductCard";

const HERO_SLIDES = [
  {
    id: "superfoods",
    bgImage: "/images/hero-lifestyle.jpg",
    headlineLine1: "YOUR DAILY",
    headlineLine2: "WELLNESS CARE",
    highlight: "WITHOUT THE FUSS",
    purplePill: "NO CHEMICALS • PURE HERBS • DAILY NUTRITION",
    whitePill: "30 & 60 CAPSULES",
    features: [
      "Traditional Ayurvedic Herbs You Can Trust",
      "Supports Daily Energy & Immunity*",
      "Convenient Daily Capsules",
    ],
    productImage: "/images/products/moringa-main.jpg",
    secondaryImage: "/images/products/spirulina-30-main.jpg",
    ctaTo: "/products?category=superfoods",
  },
  {
    id: "oral-care",
    bgImage: "/images/oral-care-hero.jpg",
    headlineLine1: "PURE HERBAL",
    headlineLine2: "ORAL CARE",
    highlight: "FOR MODERN LIVING",
    purplePill: "FLUORIDE FREE • ALCOHOL FREE • GENTLE FORMULA",
    whitePill: "DANT MANJAN & MOUTHWASH",
    features: [
      "Babool, Clove, Neem & Mint Formula",
      "Strengthens Gums & Fresh Breath*",
      "Safe For Everyday Use",
    ],
    productImage: "/images/products/dant-manjan-main.jpg",
    secondaryImage: "/images/products/mouthwash-main.jpg",
    ctaTo: "/products?category=oral-care",
  },
];

const OLIVE_MARQUEE = [
  { icon: <Leaf size={18} color="#FFFFFF" />, text: "Ancient Wisdom, Modern Formulations" },
  { icon: <Award size={18} color="#FFFFFF" />, text: "Crafted by Ayurvedic Experts" },
  { icon: <HeartHandshake size={18} color="#FFFFFF" />, text: "Made to Support Your Wellness Journey" },
];

const DEFAULT_CATEGORY_CARDS = [
  {
    title: "Ayurvedic\nSuperfoods",
    to: "/products?category=superfoods",
    image: "/images/products/moringa-main.jpg",
  },
  {
    title: "Daily\nNutrition",
    to: "/products?category=superfoods",
    image: "/images/products/seabuckthorn-main.jpg",
  },
  {
    title: "Ayurvedic\nOral Care",
    to: "/products?category=oral-care",
    image: "/images/products/dant-manjan-main.jpg",
  },
  {
    title: "Shop All\nProducts",
    to: "/products",
    image: "/images/products/mouthwash-main.jpg",
  },
];

const WHY_CARDS = [
  {
    left: "Support of\n10,000+",
    title: "Happy Customers",
    desc: "Loved across Delhi NCR, UP, and India by people seeking authentic everyday wellness.",
  },
  {
    left: "Unique",
    title: "Blend of Ayurvedic & Herbal Ingredients",
    desc: "Every formulation focuses on quality, purity, and traditional botanical goodness.",
  },
  {
    left: "Science +\nAyurveda",
    title: "Traditional Wisdom for Modern Living",
    desc: "Formulated using time-tested Ayurvedic herbs tailored for today’s busy lifestyle.",
  },
  {
    left: "Pure &\nNatural",
    title: "Transparent & Honest Labels",
    desc: "Clear ingredient details, honest pack sizes (30 & 60 capsules, 50 g), and simple usage.",
  },
  {
    left: "100%\nHerbal",
    title: "Clean, Conscious, Cruelty-Free",
    desc: "No harsh shortcuts or unnecessary additives—just pure Ayurvedic nutrition and oral care.",
  },
];

export default function HomePage() {
  const { products, categories, loading } = useProducts();
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeTab, setActiveTab] = useState("best");
  const [liveReviews, setLiveReviews] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRecentApprovedReviews(6).then((rows) => {
      if (rows && rows.length > 0) setLiveReviews(rows);
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const dynamicCategories = categories.filter((c) => c.id !== "all");
  const homeTabs = [
    { id: "best", label: "Best Sellers" },
    ...dynamicCategories.map((c) => ({ id: c.id, label: c.label })),
  ];

  const oliveCards =
    dynamicCategories.length > 0
      ? [
          ...dynamicCategories.slice(0, 3).map((c, idx) => ({
            title: c.label,
            to: `/products?category=${encodeURIComponent(c.id)}`,
            image: c.image || DEFAULT_CATEGORY_CARDS[idx % DEFAULT_CATEGORY_CARDS.length].image,
          })),
          {
            title: "Shop All\nProducts",
            to: "/products",
            image: "/images/products/mouthwash-main.jpg",
          },
        ]
      : DEFAULT_CATEGORY_CARDS;

  const displayedProducts =
    activeTab === "best"
      ? products.slice(0, 4)
      : products.filter((p) => p.category === activeTab);

  return (
    <>
      {/* 1. Full-Bleed Smooth Sliding Hero Carousel */}
      <section className="hero-banner-wrap">
        <div
          className="hero-slider-track"
          style={{ transform: `translateX(-${slideIdx * 100}%)` }}
        >
          {HERO_SLIDES.map((slide) => (
            <div key={slide.id} className="hero-slide-frame">
              <img
                src={slide.bgImage}
                alt={slide.headlineLine2}
                className="hero-bg-photo"
              />
              <div className="hero-dark-scrim" />

              <div className="hero-slide-inner">
                <div className="hero-text-col">
                  <h1 className="hero-headline-white">
                    {slide.headlineLine1}{" "}
                    <br />
                    {slide.headlineLine2}
                  </h1>

                  <div className="hero-yellow-bar">{slide.highlight}</div>

                  <div className="hero-pills-row">
                    <span className="hero-purple-pill">{slide.purplePill}</span>{" "}
                    <span className="hero-white-pill">{slide.whitePill}</span>
                  </div>

                  <div className="hero-feature-box">
                    {slide.features.map((feat) => (
                      <div key={feat} className="hero-feature-item">
                        <span className="hero-feat-check">✓</span>
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  <div className="hero-cta-row-wrap">
                    <Link
                      to={slide.ctaTo}
                      className="btn-sage-pill hero-cta-btn"
                    >
                      Shop Now <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="hero-dots">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              className={`hero-dot ${idx === slideIdx ? "active" : ""}`}
              onClick={() => setSlideIdx(idx)}
            />
          ))}
        </div>
      </section>

      {/* 2. Deep Olive-Green Band + 4 Pill Category Cards matching ref-image/image copy.png */}
      <section className="olive-band">
        <div style={{ overflow: "hidden", width: "100%", marginBottom: 8 }}>
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div key={dup} style={{ display: "flex", flexShrink: 0 }} aria-hidden={dup === 1}>
                {[...OLIVE_MARQUEE, ...OLIVE_MARQUEE].map((item, idx) => (
                  <div key={idx} className="olive-marquee-item">
                    {item.icon}
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="container">
          <div className="category-pills-4">
            {oliveCards.map((cat) => (
              <div
                key={cat.title}
                className="ayuvya-cat-pill-card"
                onClick={() => navigate(cat.to)}
              >
                <div className="ayuvya-cat-arrow">
                  <ArrowRight size={15} />
                </div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#1B2E04",
                    lineHeight: 1.2,
                    whiteSpace: "pre-line",
                  }}
                >
                  {cat.title}
                </div>
                <img
                  src={cat.image}
                  alt={cat.title}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderLeft: "1px solid rgba(27,46,4,0.12)",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Best Sellers Section matching ref-image/image copy.png */}
      <section className="section-pad">
        <div className="container">
          <h2 className="section-heading-center">
            High-Quality Ingredients. Honest Formulations.
          </h2>

          <div className="ayuvya-tabs-row">
            {homeTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`ayuvya-tab-btn ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ textAlign: "center", padding: "40px 16px", color: "#525252" }}>
              Loading products...
            </div>
          ) : displayedProducts.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "44px 20px",
                background: "#FBF8EC",
                borderRadius: 16,
                border: "1px solid #e5e1d4",
              }}
            >
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
                Products Coming Soon
              </h3>
              <p style={{ fontSize: 14, color: "#525252", marginBottom: 16 }}>
                Our Ayurvedic formulations are being updated. Contact us directly for orders and enquiries.
              </p>
              <Link to="/contact" className="btn-sage-pill">
                Contact Us
              </Link>
            </div>
          ) : (
            <div className="products-grid-4">
              {displayedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: 34 }}>
            <Link to="/products" className="btn-sage-pill">
              Shop All Products
            </Link>
          </div>
        </div>
      </section>

      {/* 4. About Ayuvela Ayurveda — Rooted in Results. Proven by People. */}
      <section id="about-ayuvela" className="section-pad" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="rooted-split-wrap">
            <div className="rooted-left-cream">
              <span
                style={{
                  display: "inline-block",
                  fontSize: 11.5,
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  color: "#2D4820",
                  background: "#eef4e4",
                  padding: "4px 12px",
                  borderRadius: 999,
                  marginBottom: 10,
                }}
              >
                About Ayuvela Ayurveda
              </span>
              <h2
                style={{
                  fontSize: "clamp(24px, 2.8vw, 32px)",
                  fontWeight: 800,
                  color: "#111827",
                  marginBottom: 14,
                  lineHeight: 1.2,
                }}
              >
                Back to Nature, Back to You. Rooted in Results.
              </h2>
              <p
                style={{
                  fontSize: 15,
                  color: "#374151",
                  lineHeight: 1.65,
                  marginBottom: 12,
                }}
              >
                Ayuvela Ayurveda is a return to balance in a world that’s forgotten how to pause.
                Rooted in Kosi Kalan, Mathura (Uttar Pradesh) and serving families across Delhi NCR
                and India, we bring the timeless wisdom of Ayurveda into modern living through pure
                Ayurvedic superfood capsules and gentle herbal oral care.
              </p>
              <p
                style={{
                  fontSize: 14,
                  color: "#4b5563",
                  lineHeight: 1.6,
                  marginBottom: 22,
                }}
              >
                Every formulation prioritizes clean botanicals, transparent labeling, and honest
                pricing — from Moringa, Spirulina, Wheatgrass &amp; Sea Buckthorn capsules to daily
                Dant Manjan &amp; Herbal Mouth Wash.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Link to="/products" className="btn-sage-pill">
                  Explore Products
                </Link>
                <Link to="/contact" className="btn-sage-outline-pill">
                  Contact Us
                </Link>
              </div>
            </div>

            <div className="rooted-right-photo">
              <img src="/images/rooted-forest.jpg" alt="Ayuvela Ayurveda Herbs" />
              <div className="rooted-watermark">AYUVELA</div>
            </div>
          </div>

          <div className="why-grid-3">
            {WHY_CARDS.map((card) => (
              <div key={card.title} className="why-beige-card">
                <div className="why-left-italic" style={{ whiteSpace: "pre-line" }}>
                  {card.left}
                </div>
                <div>
                  <h3 style={{ fontSize: 15.5, fontWeight: 800, color: "#111827", marginBottom: 4 }}>
                    {card.title}
                  </h3>
                  <p style={{ fontSize: 13, color: "#4b5563", lineHeight: 1.5 }}>{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Videos Section (0358 first) */}
      <section id="videos" className="section-pad" style={{ paddingTop: 10 }}>
        <div className="container">
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: 0.9,
                color: "#2D4820",
                background: "#eef4e4",
                padding: "5px 14px",
                borderRadius: 999,
                marginBottom: 10,
              }}
            >
              <PlayCircle size={15} /> Ayuvela Reels &amp; Highlights
            </span>
            <h2 className="section-heading-center" style={{ marginBottom: 6 }}>
              See Ayuvela in Action
            </h2>
            <p style={{ fontSize: 14.5, color: "#525252", maxWidth: 560, margin: "0 auto" }}>
              Watch how our pure herbal superfoods and oral care essentials fit effortlessly into
              your everyday routine.
            </p>
          </div>

          <div className="videos-grid-4">
            {STORE_VIDEOS.map((vid, idx) => (
              <div key={vid.id} className="video-reel-card">
                <div className="video-reel-frame">
                  <video
                    src={vid.src}
                    controls
                    playsInline
                    preload="metadata"
                    muted={idx === 0}
                  />
                </div>
                <div className="video-reel-body">
                  <h3>{vid.title}</h3>
                  <p>{vid.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Customer Reviews Section */}
      <section id="customer-reviews" className="section-pad" style={{ paddingTop: 8 }}>
        <div className="container">
          <div className="reviews-band">
            <h2 className="section-heading-center" style={{ marginBottom: 8 }}>
              What Our Customers Say
            </h2>
            <p
              style={{
                textAlign: "center",
                fontSize: 14,
                color: "#525252",
                maxWidth: 560,
                margin: "0 auto 28px",
              }}
            >
              Real experiences shared by Ayuvela Ayurveda customers. Open any product to read or add
              your own rating and review.
            </p>

            <div className="reviews-grid-3">
              {(liveReviews.length > 0
                ? liveReviews.slice(0, 3).map((r) => ({
                    id: r.id,
                    productSlug: r.products?.slug || "ayuvela-ayurvedic-dant-manjan",
                    productName: r.products?.name || "Ayuvela Product",
                    image: r.products?.image || "/images/products/dant-manjan-main.jpg",
                    rating: r.rating,
                    reviewerName: r.reviewer_name,
                    city: r.reviewer_city || "India",
                    title: r.title || "Verified Customer Review",
                    comment: r.comment,
                  }))
                : FEATURED_REVIEWS
              ).map((rev) => (
                <article key={rev.id} className="review-ref-card">
                  <img
                    src={rev.image}
                    alt={rev.productName}
                    className="review-ref-img"
                    loading="lazy"
                  />
                  <div className="review-ref-body">
                    <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={15}
                          fill={i < rev.rating ? "#C9A24D" : "none"}
                          color={i < rev.rating ? "#C9A24D" : "#9ca3af"}
                        />
                      ))}
                    </div>
                    <h3 style={{ fontSize: 15.5, fontWeight: 800, color: "#111827" }}>
                      {rev.title}
                    </h3>
                    <p style={{ fontSize: 13.5, color: "#4b5563", lineHeight: 1.55 }}>
                      “{rev.comment}”
                    </p>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1B2E04", marginTop: "auto" }}>
                      — {rev.reviewerName} ({rev.city})
                    </div>
                    <Link
                      to={`/products/${encodeURIComponent(rev.productSlug)}#reviews`}
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#3D5F39",
                        textDecoration: "underline",
                      }}
                    >
                      {rev.productName} &rarr;
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
