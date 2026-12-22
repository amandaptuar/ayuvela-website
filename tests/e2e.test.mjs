import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  calcDiscountPct,
  calcOrderTotals,
  filterAndSortProducts,
  isValidPhone,
  isValidPincode,
  normalizeCategory,
  normalizeProduct,
  slugify,
  toDbCategory,
  toDbProduct,
} from "../src/utils/storeHelpers.js";
import {
  BRAND_INFO,
  CATALOG_CATEGORIES,
  CATALOG_PRODUCTS,
  FEATURED_REVIEWS,
  STORE_VIDEOS,
} from "../src/data/products.js";

const ROOT = path.resolve(process.cwd());

test("slugify generates clean URL-safe slugs", () => {
  assert.equal(slugify("Ayuvela Moringa Capsules!"), "ayuvela-moringa-capsules");
  assert.equal(slugify("  50g Dant Manjan  "), "50g-dant-manjan");
});

test("calcOrderTotals applies free shipping at >= ₹499 and ₹49 below ₹499", () => {
  assert.deepEqual(calcOrderTotals([]), { subtotal: 0, shippingFee: 0, totalAmount: 0 });
  assert.deepEqual(calcOrderTotals([{ price: 199, qty: 2 }]), {
    subtotal: 398,
    shippingFee: 49,
    totalAmount: 447,
  });
  assert.deepEqual(calcOrderTotals([{ price: 499, qty: 1 }]), {
    subtotal: 499,
    shippingFee: 0,
    totalAmount: 499,
  });
  // Clamps negative values safely
  assert.deepEqual(calcOrderTotals([{ price: -100, qty: 2 }]), {
    subtotal: 0,
    shippingFee: 0,
    totalAmount: 0,
  });
});

test("calcDiscountPct handles valid, zero, and inverted MRPs safely", () => {
  assert.equal(calcDiscountPct(500, 400), 20);
  assert.equal(calcDiscountPct(0, 100), 0);
  assert.equal(calcDiscountPct(300, 350), 0);
});

test("isValidPhone and isValidPincode validate Indian customer inputs", () => {
  assert.equal(isValidPhone("+91 8755141790"), true);
  assert.equal(isValidPhone("8755141790"), true);
  assert.equal(isValidPhone("12345"), false);
  assert.equal(isValidPhone("abcdefghij"), false);

  assert.equal(isValidPincode("110016"), true);
  assert.equal(isValidPincode("201301"), true);
  assert.equal(isValidPincode("11001"), false);
  assert.equal(isValidPincode("11001A"), false);
});

test("toDbCategory and normalizeCategory support custom dynamic categories", () => {
  const dbCat = toDbCategory({
    name: "Skin & Hair Care",
    description: "Herbal oils and serums",
    sortOrder: 3,
  });
  assert.equal(dbCat.slug, "skin-hair-care");
  assert.equal(dbCat.name, "Skin & Hair Care");

  const norm = normalizeCategory({ ...dbCat, id: "cat-uuid-1" });
  assert.equal(norm.id, "cat-uuid-1");
  assert.equal(norm.slug, "skin-hair-care");
});

test("toDbProduct and normalizeProduct round-trip and clamp ratings safely", () => {
  const dbRow = toDbProduct({
    name: "Test Herbal Product",
    category: "oral-care",
    categoryLabel: "Ayurvedic Oral Care",
    rating: 9,
    reviewsCount: -5,
    shortDesc: "Herbal formula",
    ingredients: ["Neem", "Clove"],
    benefits: ["Fresh breath"],
    variants: [{ label: "50 g", price: 199, mrp: 249 }],
    image: "/images/dant-manjan.jpg",
  });

  assert.equal(dbRow.category, "oral-care");
  assert.equal(dbRow.rating, 5);
  assert.equal(dbRow.reviews_count, 0);

  const normalized = normalizeProduct({ ...dbRow, id: "uuid-1" });
  assert.equal(normalized.id, "uuid-1");
  assert.equal(normalized.categoryLabel, "Ayurvedic Oral Care");
  assert.equal(normalized.variants[0].price, 199);
});

test("filterAndSortProducts handles search, category, and empty variants without crashing", () => {
  const list = [
    normalizeProduct({
      id: "1",
      name: "Moringa Capsules",
      category: "superfoods",
      rating: 4.9,
      short_desc: "Energy",
      ingredients: ["Moringa"],
      variants: [{ label: "30 Caps", price: 399, mrp: 499 }],
    }),
    normalizeProduct({
      id: "2",
      name: "Empty Variant Item",
      category: "oral-care",
      rating: 4.2,
      short_desc: "Oral rinse",
      ingredients: ["Tulsi"],
      variants: [],
    }),
    normalizeProduct({
      id: "3",
      name: "Dant Manjan",
      category: "oral-care",
      rating: 4.8,
      short_desc: "Teeth care",
      ingredients: ["Clove", "Neem"],
      variants: [{ label: "50 g", price: 199, mrp: 249 }],
    }),
  ];

  const oral = filterAndSortProducts(list, { category: "oral-care", sortBy: "price-low" });
  assert.equal(oral.length, 2);
  assert.equal(oral[0].id, "2");
  assert.equal(oral[1].id, "3");

  const searchClove = filterAndSortProducts(list, { query: "clove" });
  assert.equal(searchClove.length, 1);
  assert.equal(searchClove[0].name, "Dant Manjan");

  const topRated = filterAndSortProducts(list, { sortBy: "rating" });
  assert.equal(topRated[0].id, "1");
});

test("Supabase schema.sql defines categories, products, orders, enquiries, reviews, RLS, track_order, and no seed products", () => {
  const sql = fs.readFileSync(path.join(ROOT, "supabase", "schema.sql"), "utf8");
  for (const table of [
    "public.categories",
    "public.products",
    "public.orders",
    "public.enquiries",
    "public.product_reviews",
  ]) {
    assert.match(sql, new RegExp(`create table if not exists ${table.replace(".", "\\.")}`, "i"));
    assert.match(sql, new RegExp(`alter table ${table.replace(".", "\\.")} enable row level security`, "i"));
  }
  assert.match(sql, /create or replace function public\.track_order/i);
  assert.match(sql, /create or replace function public\.sync_product_rating_stats/i);
  assert.match(sql, /create or replace function public\.sync_product_category_fields/i);
  assert.match(sql, /create or replace function public\.sync_category_to_products/i);
  assert.match(sql, /rating numeric\(2,1\) not null default 0\.0/i);
  assert.match(sql, /insert into storage\.buckets/i);
  assert.equal(/insert into public\.products/i.test(sql), false, "schema.sql must not contain seed product inserts");
});

test("Required static assets and pages exist in project", () => {
  const requiredFiles = [
    "public/logo.png",
    "public/_redirects",
    "vercel.json",
    "public/images/hero-lifestyle.jpg",
    "public/images/oral-care-hero.jpg",
    "public/images/rooted-forest.jpg",
    "src/pages/HomePage.jsx",
    "src/pages/ProductsPage.jsx",
    "src/pages/ProductDetailPage.jsx",
    "src/pages/ContactPage.jsx",
    "src/pages/AdminPage.jsx",
  ];
  for (const rel of requiredFiles) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `Missing required file: ${rel}`);
  }
});

test("All 6 catalog products have verified images, details, directions, and no cross-product mixing", () => {
  assert.equal(CATALOG_CATEGORIES.length, 2);
  assert.equal(CATALOG_PRODUCTS.length, 6);

  const expectedPrefixes = {
    "ayuvela-moringa-capsule": "moringa-",
    "ayuvela-spirulina-capsule": "spirulina-",
    "ayuvela-wheatgrass-capsule": "wheatgrass-",
    "ayuvela-sea-buckthorn-capsule": "seabuckthorn-",
    "ayuvela-ayurvedic-dant-manjan": "dant-manjan-",
    "ayuvela-herbal-mouth-wash": "mouthwash-",
  };

  const slugs = new Set();
  for (const prod of CATALOG_PRODUCTS) {
    assert.equal(slugs.has(prod.slug), false, `Duplicate product slug: ${prod.slug}`);
    slugs.add(prod.slug);

    assert.ok(prod.shortDesc.length > 20, `Missing description on ${prod.name}`);
    assert.ok(prod.ingredients.length >= 3, `Missing ingredients on ${prod.name}`);
    assert.ok(prod.benefits.length >= 3, `Missing benefits on ${prod.name}`);
    assert.ok(prod.usage.includes("Step 1"), `Missing step-by-step usage directions on ${prod.name}`);
    assert.ok(prod.variants.length >= 1, `Missing variants on ${prod.name}`);
    assert.ok(prod.gallery.length >= 4, `Missing gallery images on ${prod.name}`);

    const prefix = expectedPrefixes[prod.slug];
    const allImages = [
      prod.image,
      ...prod.gallery.map((g) => g.src),
      ...prod.variants.map((v) => v.image).filter(Boolean),
    ];
    for (const imgPath of allImages) {
      assert.ok(
        imgPath.startsWith(`/images/products/${prefix}`),
        `Cross-product image mismatch on ${prod.slug}: ${imgPath}`
      );
      const diskPath = path.join(ROOT, "public", imgPath.replace(/^\//, ""));
      assert.equal(fs.existsSync(diskPath), true, `Missing image file on disk: ${diskPath}`);
    }
  }
});

test("Official price list, Dant Manjan 30g & 50g, videos (0358 first), reviews, and updated address/phones are present", () => {
  assert.match(BRAND_INFO.address, /Kosi Kalan.*Mathura.*281403/i);
  assert.equal(BRAND_INFO.email, "Ayuvelaayurveda468@gmail.com");
  assert.match(BRAND_INFO.phone, /8630802632/);
  assert.match(BRAND_INFO.secondaryPhone, /8755141790/);
  assert.equal(BRAND_INFO.whatsappNumber, "918630802632");

  assert.equal(STORE_VIDEOS.length, 4);
  assert.equal(STORE_VIDEOS[0].src, "/videos/IMG_0358.MP4");
  for (const vid of STORE_VIDEOS) {
    const vidDisk = path.join(ROOT, "public", vid.src.replace(/^\//, ""));
    assert.equal(fs.existsSync(vidDisk), true, `Missing video file: ${vidDisk}`);
  }

  assert.ok(FEATURED_REVIEWS.length >= 3);

  const bySlug = new Map(CATALOG_PRODUCTS.map((p) => [p.slug, p]));
  assert.deepEqual(
    bySlug.get("ayuvela-ayurvedic-dant-manjan").variants.map((v) => [v.label, v.price, v.mrp]),
    [
      ["30 g Pack", 49, 60],
      ["50 g Pack", 70, 80],
    ]
  );
  assert.deepEqual(
    bySlug.get("ayuvela-herbal-mouth-wash").variants.map((v) => [v.price, v.mrp]),
    [[79, 130]]
  );
  for (const slug of [
    "ayuvela-moringa-capsule",
    "ayuvela-spirulina-capsule",
    "ayuvela-wheatgrass-capsule",
  ]) {
    assert.deepEqual(
      bySlug.get(slug).variants.map((v) => [v.price, v.mrp]),
      [
        [169, 299],
        [249, 499],
      ]
    );
  }
  assert.deepEqual(
    bySlug.get("ayuvela-sea-buckthorn-capsule").variants.map((v) => [v.price, v.mrp]),
    [[249, 499]]
  );
});
