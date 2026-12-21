import { supabase, isSupabaseConfigured } from "../lib/supabase";
import {
  calcOrderTotals,
  isValidPhone,
  isValidPincode,
  normalizeCategory,
  normalizeProduct,
  toDbCategory,
  toDbProduct,
} from "../utils/storeHelpers";

export { normalizeProduct, normalizeCategory };

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
    );
  }
}

// ============================================================================
// PRODUCTS API (Supabase Only)
// ============================================================================
export async function fetchActiveProducts() {
  if (!isSupabaseConfigured || !supabase) return [];

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Supabase fetchActiveProducts error:", error);
    return [];
  }
  return (data || []).map(normalizeProduct);
}

export async function fetchAllProductsAdmin() {
  requireSupabase();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data || []).map(normalizeProduct);
}

export async function createProduct(input) {
  requireSupabase();
  const payload = toDbProduct(input);
  payload.rating = 0;
  payload.reviews_count = 0;
  const { data, error } = await supabase.from("products").insert(payload).select().single();
  if (error) throw error;
  return normalizeProduct(data);
}

export async function updateProduct(id, input) {
  requireSupabase();
  const payload = toDbProduct(input);
  delete payload.slug;
  delete payload.rating;
  delete payload.reviews_count;

  const { data, error } = await supabase
    .from("products")
    .update(payload)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return normalizeProduct(data);
}

export async function deleteProduct(id) {
  requireSupabase();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
  return true;
}

export async function uploadProductImage(file) {
  requireSupabase();
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(filePath, file, { upsert: true });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from("product-images").getPublicUrl(filePath);
  return data.publicUrl;
}

// ============================================================================
// CATEGORIES API (Supabase Only)
// ============================================================================
export async function fetchActiveCategories() {
  if (!isSupabaseConfigured || !supabase) return [];

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Supabase fetchActiveCategories error:", error);
    return [];
  }
  return (data || []).map(normalizeCategory);
}

export async function fetchAllCategoriesAdmin() {
  requireSupabase();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data || []).map(normalizeCategory);
}

export async function createCategory(input) {
  requireSupabase();
  const payload = toDbCategory(input);
  const { data, error } = await supabase.from("categories").insert(payload).select().single();
  if (error) throw error;
  return normalizeCategory(data);
}

export async function updateCategory(id, input) {
  requireSupabase();
  const payload = toDbCategory(input);
  const { data, error } = await supabase
    .from("categories")
    .update(payload)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return normalizeCategory(data);
}

export async function deleteCategory(id) {
  requireSupabase();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw error;
  return true;
}

// ============================================================================
// ORDERS API (Supabase Only)
// ============================================================================
export function generateOrderNumber() {
  const year = new Date().getFullYear();
  const timePart = Date.now().toString().slice(-4);
  const randPart = Math.floor(10 + Math.random() * 90);
  return `AYV-${year}-${timePart}${randPart}`;
}

export async function createOrder(orderInput) {
  requireSupabase();
  if (!Array.isArray(orderInput.items) || orderInput.items.length === 0) {
    throw new Error("Your cart is empty.");
  }
  if (!isValidPhone(orderInput.customerPhone)) {
    throw new Error("Please enter a valid 10-digit phone / WhatsApp number.");
  }
  if (!isValidPincode(orderInput.pincode)) {
    throw new Error("Please enter a valid 6-digit pincode.");
  }

  const totals = calcOrderTotals(orderInput.items);
  const orderNumber = generateOrderNumber();
  const row = {
    order_number: orderNumber,
    customer_name: orderInput.customerName.trim(),
    customer_phone: orderInput.customerPhone.trim(),
    customer_email: (orderInput.customerEmail || "").trim(),
    shipping_address: orderInput.shippingAddress.trim(),
    city: orderInput.city.trim(),
    state: (orderInput.state || "").trim(),
    pincode: orderInput.pincode.trim(),
    payment_method: orderInput.paymentMethod || "COD",
    payment_status: "pending",
    order_status: "pending",
    items: orderInput.items,
    subtotal: totals.subtotal,
    shipping_fee: totals.shippingFee,
    total_amount: totals.totalAmount,
    notes: (orderInput.notes || "").trim(),
  };

  const { error } = await supabase.from("orders").insert(row);
  if (error) throw error;
  return { ...row, created_at: new Date().toISOString() };
}

export async function trackOrder(orderNumber) {
  requireSupabase();
  const cleanId = String(orderNumber || "").trim();
  if (!cleanId) throw new Error("Please enter your Order ID.");
  const { data, error } = await supabase.rpc("track_order", {
    p_order_number: cleanId,
  });
  if (error) throw error;
  return Array.isArray(data) && data.length > 0 ? data[0] : null;
}

export async function fetchOrdersAdmin() {
  requireSupabase();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function updateOrderAdmin(id, updates) {
  requireSupabase();
  const { data, error } = await supabase
    .from("orders")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteOrderAdmin(id) {
  requireSupabase();
  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) throw error;
  return true;
}

// ============================================================================
// ENQUIRIES API (Supabase Only)
// ============================================================================
export async function createEnquiry(enquiryInput) {
  requireSupabase();
  if (!isValidPhone(enquiryInput.phone)) {
    throw new Error("Please enter a valid 10-digit phone / WhatsApp number.");
  }
  const row = {
    name: enquiryInput.name.trim(),
    phone: enquiryInput.phone.trim(),
    email: (enquiryInput.email || "").trim(),
    interest: enquiryInput.interest || "General Enquiry",
    message: enquiryInput.message.trim(),
    status: "new",
  };

  const { error } = await supabase.from("enquiries").insert(row);
  if (error) throw error;
  return row;
}

export async function fetchEnquiriesAdmin() {
  requireSupabase();
  const { data, error } = await supabase
    .from("enquiries")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function updateEnquiryAdmin(id, updates) {
  requireSupabase();
  const { data, error } = await supabase
    .from("enquiries")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteEnquiryAdmin(id) {
  requireSupabase();
  const { error } = await supabase.from("enquiries").delete().eq("id", id);
  if (error) throw error;
  return true;
}

// ============================================================================
// PRODUCT REVIEWS & RATINGS API (Supabase Only)
// ============================================================================
export async function fetchProductReviews(productId) {
  if (!isSupabaseConfigured || !supabase || !productId) return [];
  const { data, error } = await supabase
    .from("product_reviews")
    .select("*")
    .eq("product_id", productId)
    .eq("is_approved", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase fetchProductReviews error:", error);
    return [];
  }
  return data || [];
}

export async function fetchRecentApprovedReviews(limit = 6) {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from("product_reviews")
    .select("*, products(name, slug, image)")
    .eq("is_approved", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Supabase fetchRecentApprovedReviews error:", error);
    return [];
  }
  return data || [];
}

export async function createProductReview(reviewInput) {
  requireSupabase();
  const ratingVal = Number(reviewInput.rating);
  if (!Number.isFinite(ratingVal) || ratingVal < 1 || ratingVal > 5) {
    throw new Error("Rating must be between 1 and 5 stars.");
  }
  const row = {
    product_id: reviewInput.productId,
    reviewer_name: reviewInput.reviewerName.trim(),
    reviewer_city: (reviewInput.reviewerCity || "").trim(),
    rating: Math.round(ratingVal),
    title: (reviewInput.title || "").trim(),
    comment: reviewInput.comment.trim(),
    is_approved: reviewInput.isApproved !== false,
  };

  const { error } = await supabase.from("product_reviews").insert(row);
  if (error) throw error;
  return row;
}

export async function fetchAllReviewsAdmin() {
  requireSupabase();
  const { data, error } = await supabase
    .from("product_reviews")
    .select("*, products(name)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function updateReviewAdmin(id, updates) {
  requireSupabase();
  const { data, error } = await supabase
    .from("product_reviews")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteReviewAdmin(id) {
  requireSupabase();
  const { error } = await supabase.from("product_reviews").delete().eq("id", id);
  if (error) throw error;
  return true;
}
