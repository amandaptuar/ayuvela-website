import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";
import { PRODUCTS, CATEGORIES } from "../data/products";
import ProductCard from "../components/ProductCard";
import ProductModal from "../components/ProductModal";

export default function ProductsPage({ initialSearch = "" }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCat, setSelectedCat] = useState(searchParams.get("category") || "all");
  const [query, setQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState("featured");
  const [activeProduct, setActiveProduct] = useState(null);

  useEffect(() => {
    const paramCat = searchParams.get("category");
    if (paramCat && CATEGORIES.some((c) => c.id === paramCat)) {
      setSelectedCat(paramCat);
    }
  }, [searchParams]);

  useEffect(() => {
    if (initialSearch) setQuery(initialSearch);
  }, [initialSearch]);

  const handleCatChange = (catId) => {
    setSelectedCat(catId);
    if (catId === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ category: catId });
    }
  };

  const filtered = PRODUCTS.filter((p) => {
    const matchesCat = selectedCat === "all" || p.category === selectedCat;
    const q = query.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.shortDesc.toLowerCase().includes(q) ||
      p.ingredients.some((i) => i.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === "price-low") return a.variants[0].price - b.variants[0].price;
    if (sortBy === "price-high") return b.variants[0].price - a.variants[0].price;
    if (sortBy === "rating") return b.rating - a.rating;
    return 0;
  });

  return (
    <>
      <section
        style={{
          background: "linear-gradient(100deg, #FBF8EC 0%, #E7F0D8 100%)",
          padding: "36px 0",
          borderBottom: "1px solid #E5E1D4",
        }}
      >
        <div className="container" style={{ textAlign: "center" }}>
          <h1 style={{ fontSize: "clamp(26px, 3.2vw, 36px)", fontWeight: 800, color: "#111827" }}>
            All Ayurvedic Products
          </h1>
          <p style={{ color: "#4b5563", maxWidth: 560, margin: "6px auto 0", fontSize: 15 }}>
            High-Quality Ingredients. Honest Formulations. Explore Superfoods &amp; Oral Care.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 14,
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 24,
            }}
          >
            <div style={{ position: "relative", flex: "1 1 280px", maxWidth: 420 }}>
              <Search
                size={17}
                color="#555e54"
                style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }}
              />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: 40, borderRadius: 999 }}
                placeholder="Search products or ingredients (e.g. Moringa, Clove)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <SlidersHorizontal size={16} color="#555e54" />
              <select
                className="form-input"
                style={{ width: "auto", minWidth: 180, borderRadius: 999 }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Sort: Featured</option>
                <option value="rating">Sort: Top Rated</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="ayuvya-tabs-row" style={{ justifyContent: "flex-start", marginBottom: 28 }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`ayuvya-tab-btn ${selectedCat === cat.id ? "active" : ""}`}
                onClick={() => handleCatChange(cat.id)}
              >
                {cat.label} ({cat.count})
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "60px 20px",
                background: "#FBF8EC",
                borderRadius: 18,
              }}
            >
              <h3 style={{ fontSize: 19, marginBottom: 8 }}>No matching products found</h3>
              <p style={{ color: "#4b5563", marginBottom: 18 }}>
                Try clearing your search or switching categories.
              </p>
              <button
                className="btn-sage-pill"
                onClick={() => {
                  setQuery("");
                  handleCatChange("all");
                }}
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div className="products-grid-4">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpenDetail={setActiveProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <ProductModal product={activeProduct} onClose={() => setActiveProduct(null)} />
    </>
  );
}
