export const FREE_SHIPPING_THRESHOLD = 499;
export const STANDARD_SHIPPING_FEE = 49;

export function slugify(text) {
  return (text || "product")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isValidPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidPincode(pincode) {
  return /^\d{6}$/.test(String(pincode || "").trim());
}

export function calcOrderTotals(items) {
  const safeItems = Array.isArray(items) ? items : [];
  const subtotal = safeItems.reduce(
    (sum, item) => sum + Math.max(0, Number(item.price || 0)) * Math.max(0, Number(item.qty || 0)),
    0
  );
  const shippingFee = subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const totalAmount = subtotal + shippingFee;
  return { subtotal, shippingFee, totalAmount };
}

export function calcDiscountPct(mrp, price) {
  const m = Number(mrp || 0);
  const p = Number(price || 0);
  if (m <= 0 || p >= m) return 0;
  return Math.round(((m - p) / m) * 100);
}

export function normalizeCategory(row) {
  return {
    id: row.id || row.slug,
    slug: row.slug || slugify(row.name),
    name: row.name || "",
    description: row.description || "",
    image: row.image || "",
    sortOrder: Number(row.sort_order ?? row.sortOrder ?? 0),
    isActive: row.is_active ?? row.isActive ?? true,
    createdAt: row.created_at || row.createdAt || null,
  };
}

export function toDbCategory(input) {
  const name = String(input.name || "").trim();
  return {
    slug: input.slug ? slugify(input.slug) : slugify(name),
    name,
    description: String(input.description || "").trim(),
    image: String(input.image || "").trim(),
    sort_order: Number(input.sortOrder || 0),
    is_active: input.isActive !== false,
  };
}

export function normalizeProduct(row) {
  const catSlug = row.category || "general";
  return {
    id: row.id || row.slug,
    slug: row.slug || row.id,
    name: row.name || "",
    categoryId: row.category_id || row.categoryId || null,
    category: catSlug,
    categoryLabel: row.category_label || row.categoryLabel || catSlug,
    badge: row.badge || "",
    rating: Number(row.rating ?? 0),
    reviewsCount: Number(row.reviews_count ?? row.reviewsCount ?? 0),
    shortDesc: row.short_desc ?? row.shortDesc ?? "",
    ingredients: Array.isArray(row.ingredients) ? row.ingredients : [],
    benefits: Array.isArray(row.benefits) ? row.benefits : [],
    usage: row.usage || "",
    variants:
      Array.isArray(row.variants) && row.variants.length > 0
        ? row.variants.map((v) => ({
            label: v.label,
            price: Number(v.price),
            mrp: Number(v.mrp || v.price),
            ...(v.image ? { image: v.image } : {}),
          }))
        : [],
    image: row.image || "",
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    isActive: row.is_active ?? row.isActive ?? true,
    sortOrder: Number(row.sort_order ?? row.sortOrder ?? 0),
    createdAt: row.created_at || row.createdAt || null,
  };
}

export function toDbProduct(input) {
  const category = slugify(input.category || input.categoryLabel || "general");
  const categoryLabel = String(input.categoryLabel || input.category || "General").trim();
  return {
    slug: input.slug
      ? slugify(input.slug)
      : `${slugify(input.name)}-${Date.now().toString().slice(-4)}`,
    name: String(input.name || "").trim(),
    category_id: input.categoryId || null,
    category,
    category_label: categoryLabel,
    badge: String(input.badge || "").trim(),
    rating:
      input.rating !== undefined && input.rating !== null && input.rating !== ""
        ? Math.min(5, Math.max(0, Number(input.rating)))
        : 0,
    reviews_count: Math.max(0, Number(input.reviewsCount || 0)),
    short_desc: String(input.shortDesc || "").trim(),
    ingredients: Array.isArray(input.ingredients) ? input.ingredients : [],
    benefits: Array.isArray(input.benefits) ? input.benefits : [],
    usage: String(input.usage || "").trim(),
    variants: Array.isArray(input.variants) ? input.variants : [],
    image: String(input.image || "").trim(),
    gallery: Array.isArray(input.gallery) ? input.gallery : [],
    is_active: input.isActive !== false,
    sort_order: Number(input.sortOrder || 0),
  };
}

export function filterAndSortProducts(products, { category = "all", query = "", sortBy = "featured" } = {}) {
  const q = String(query || "").trim().toLowerCase();
  return [...(products || [])]
    .filter((p) => {
      const matchesCat = category === "all" || p.category === category;
      const matchesSearch =
        !q ||
        (p.name || "").toLowerCase().includes(q) ||
        (p.shortDesc || "").toLowerCase().includes(q) ||
        (p.ingredients || []).some((i) => i.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    })
    .sort((a, b) => {
      const priceA = a.variants?.[0]?.price ?? 0;
      const priceB = b.variants?.[0]?.price ?? 0;
      if (sortBy === "price-low") return priceA - priceB;
      if (sortBy === "price-high") return priceB - priceA;
      if (sortBy === "rating") return (b.rating ?? 0) - (a.rating ?? 0);
      return 0;
    });
}
