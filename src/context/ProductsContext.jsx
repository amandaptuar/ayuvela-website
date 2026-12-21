import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchActiveCategories, fetchActiveProducts } from "../services/storeApi";
import { CATALOG_CATEGORIES, CATALOG_PRODUCTS } from "../data/products";

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [isCatalogFallback, setIsCatalogFallback] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshProducts = useCallback(async () => {
    setLoading(true);
    try {
      const [prodData, catData] = await Promise.all([
        fetchActiveProducts(),
        fetchActiveCategories(),
      ]);
      if (prodData && prodData.length > 0) {
        setProducts(prodData);
        setDbCategories(catData || []);
        setIsCatalogFallback(false);
      } else {
        setProducts(CATALOG_PRODUCTS);
        setDbCategories(catData && catData.length > 0 ? catData : CATALOG_CATEGORIES);
        setIsCatalogFallback(true);
      }
    } catch (err) {
      console.error("Failed to load products:", err);
      setProducts(CATALOG_PRODUCTS);
      setDbCategories(CATALOG_CATEGORIES);
      setIsCatalogFallback(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const categories = useMemo(() => {
    const map = new Map();

    // Seed from Supabase categories table first
    for (const c of dbCategories) {
      map.set(c.slug, {
        id: c.slug,
        uuid: c.id,
        label: c.name,
        shortLabel: c.name,
        image: c.image || "",
        description: c.description || "",
        count: 0,
      });
    }

    // Count products per category and include any product categories not yet in categories table
    for (const p of products) {
      const slug = p.category || "general";
      if (!map.has(slug)) {
        map.set(slug, {
          id: slug,
          uuid: p.categoryId || null,
          label: p.categoryLabel || slug,
          shortLabel: p.categoryLabel || slug,
          image: p.image || "",
          description: "",
          count: 0,
        });
      }
      map.get(slug).count += 1;
    }

    return [
      { id: "all", label: "All Products", count: products.length },
      ...Array.from(map.values()),
    ];
  }, [products, dbCategories]);

  return (
    <ProductsContext.Provider
      value={{ products, categories, dbCategories, isCatalogFallback, loading, refreshProducts }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error("useProducts must be used within ProductsProvider");
  return ctx;
}
