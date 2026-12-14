import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Leaf,
  Award,
  HeartHandshake,
  ArrowRight,
  Star,
} from "lucide-react";
import { PRODUCTS, TESTIMONIALS } from "../data/products";
import ProductCard from "../components/ProductCard";
import ProductModal from "../components/ProductModal";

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
    productImage: "/images/moringa-capsules.jpg",
    secondaryImage: "/images/spirulina-capsules.jpg",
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
    productImage: "/images/dant-manjan.jpg",
    secondaryImage: "/images/mouthwash.jpg",
    ctaTo: "/products?category=oral-care",
  },
];

const OLIVE_MARQUEE = [
  { icon: <Leaf size={18} color="#FFFFFF" />, text: "Ancient Wisdom, Modern Formulations" },
  { icon: <Award size={18} color="#FFFFFF" />, text: "Crafted by Ayurvedic Experts" },
  { icon: <HeartHandshake size={18} color="#FFFFFF" />, text: "Made to Support Your Wellness Journey" },
];

const CATEGORY_CARDS = [
  {
    title: "Ayurvedic\nSuperfoods",
    to: "/products?category=superfoods",
    image: "/images/moringa-capsules.jpg",
  },
  {
    title: "Daily\nNutrition",
    to: "/products?category=superfoods",
    image: "/images/seabuckthorn-capsules.jpg",
  },
  {
    title: "Ayurvedic\nOral Care",
    to: "/products?category=oral-care",
    image: "/images/dant-manjan.jpg",
  },
  {
    title: "Shop All\nProducts",
    to: "/products",
    image: "/images/mouthwash.jpg",
  },
];

const HOME_TABS = [
  { id: "best", label: "Best Sellers" },
  { id: "superfoods", label: "Superfoods & Supplements" },
  { id: "oral-care", label: "Ayurvedic Oral Care" },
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

const CUSTOMER_CARDS = [
  {
    title: "Loved this product",
    quote:
      "Moringa Capsules really worked for my daily energy! Clean natural formula with no heaviness. Perfect for busy workdays.",
    name: "Rohit Sharma",
    btnLabel: "Shop Ayuvela Moringa",
    image: "/images/moringa-capsules.jpg",
    productId: "moringa-capsules",
  },
  {
    title: "Saw real progress every morning",
    quote:
      "Started taking Spirulina & Wheatgrass capsules regularly. Digestion feels lighter and stamina stays consistent throughout the day.",
    name: "Rohan Mehta",
    btnLabel: "Shop Ayuvela Spirulina",
    image: "/images/spirulina-capsules.jpg",
    productId: "spirulina-capsules",
  },
  {
    title: "Natural freshness all day!",
    quote:
      "The Ayurvedic Dant Manjan and non-alcoholic Mouthwash feel so gentle on gums and keep breath fresh naturally. Truly authentic.",
    name: "Ravi Choudhary",
    btnLabel: "Shop Dant Manjan",
    image: "/images/dant-manjan.jpg",
    productId: "dant-manjan",
  },
  {
    title: "Great daily immunity support",
    quote:
      "Sea Buckthorn 60-capsule pack is amazing value. Fast delivery in Noida and super helpful WhatsApp support.",
    name: "Neha Kapoor",
    btnLabel: "Shop Sea Buckthorn",
    image: "/images/seabuckthorn-capsules.jpg",
    productId: "seabuckthorn-capsules",
  },
];

export default function HomePage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeTab, setActiveTab] = useState("best");
  const [activeProduct, setActiveProduct] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const displayedProducts =
    activeTab === "best"
      ? PRODUCTS.slice(0, 4)
      : PRODUCTS.filter((p) => p.category === activeTab);

  const visibleReviews = CUSTOMER_CARDS.slice(0, 3);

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
            {CATEGORY_CARDS.map((cat) => (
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
            {HOME_TABS.map((tab) => (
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

          <div className="products-grid-4">
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetail={setActiveProduct}
              />
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: 34 }}>
            <Link to="/products" className="btn-sage-pill">
              Shop All Products
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Rooted in Results. Proven by People. matching ref-image/image copy 2.png */}
      <section className="section-pad" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="rooted-split-wrap">
            <div className="rooted-left-cream">
              <h2
                style={{
                  fontSize: "clamp(24px, 2.8vw, 32px)",
                  fontWeight: 800,
                  color: "#111827",
                  marginBottom: 14,
                  lineHeight: 1.2,
                }}
              >
                Rooted in Results. Proven by People.
              </h2>
              <p
                style={{
                  fontSize: 15,
                  color: "#374151",
                  lineHeight: 1.65,
                  marginBottom: 22,
                }}
              >
                Ayuvela Ayurveda is a return to balance in a world that’s forgotten how to pause.
                Born from the roots of Indian Ayurvedic &amp; herbal wisdom and tailored for modern
                lifestyles, Ayuvela creates potent, honest, and accessible formulations that fit
                seamlessly into your life.
              </p>
              <Link to="/products" className="btn-sage-pill">
                SHOP ALL
              </Link>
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

      {/* 5. What Our Customers Say matching ref-image/image copy 3.png */}
      <section className="section-pad" style={{ paddingTop: 16 }}>
        <div className="container">
          <div className="reviews-band">
            <h2 className="section-heading-center" style={{ marginBottom: 28 }}>
              What Our Customers Say
            </h2>

            <div className="reviews-grid-3">
              {visibleReviews.map((rev) => {
                const matchedProd = PRODUCTS.find((p) => p.id === rev.productId) || PRODUCTS[0];
                return (
                  <div key={rev.name} className="review-ref-card">
                    <img src={rev.image} alt={rev.title} className="review-ref-img" />

                    <div className="review-ref-body">
                      <h3 style={{ fontSize: 15.5, fontWeight: 800, color: "#111827" }}>
                        {rev.title}
                      </h3>
                      <p
                        style={{
                          fontSize: 13,
                          fontStyle: "italic",
                          fontWeight: 600,
                          color: "#1f2937",
                          lineHeight: 1.5,
                        }}
                      >
                        &ldquo;{rev.quote}&rdquo;
                      </p>
                      <div style={{ fontSize: 12.5, color: "#4b5563", fontWeight: 500 }}>
                        - {rev.name}
                      </div>

                      <div style={{ display: "flex", gap: 3, margin: "4px 0" }}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={15} fill="#84CC16" color="#84CC16" />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveProduct(matchedProd)}
                        style={{
                          background: "#1B2E04",
                          color: "#FFFFFF",
                          fontSize: 13,
                          fontWeight: 700,
                          padding: "8px 18px",
                          borderRadius: 999,
                          marginTop: "auto",
                        }}
                      >
                        {rev.btnLabel}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <ProductModal product={activeProduct} onClose={() => setActiveProduct(null)} />
    </>
  );
}
