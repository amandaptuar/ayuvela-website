import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Leaf,
  Award,
  HeartHandshake,
  ArrowRight,
} from "lucide-react";
import { useProducts } from "../context/ProductsContext";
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

const DEFAULT_CATEGORY_CARDS = [
  {
    title: "Ayurvedic\nSuperfoods",
    to: "/products",
    image: "/images/moringa-capsules.jpg",
  },
  {
    title: "Daily\nNutrition",
    to: "/products",
    image: "/images/seabuckthorn-capsules.jpg",
  },
  {
    title: "Ayurvedic\nOral Care",
    to: "/products",
    image: "/images/dant-manjan.jpg",
  },
  {
    title: "Shop All\nProducts",
    to: "/products",
    image: "/images/mouthwash.jpg",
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
  const [activeProduct, setActiveProduct] = useState(null);
  const navigate = useNavigate();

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
            image: "/images/mouthwash.jpg",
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
                  onOpenDetail={setActiveProduct}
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

      <ProductModal product={activeProduct} onClose={() => setActiveProduct(null)} />
    </>
  );
}
