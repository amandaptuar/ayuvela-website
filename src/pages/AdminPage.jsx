import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Upload,
  Search,
  RefreshCw,
  CheckCircle2,
  X,
  MessageCircle,
  Lock,
  ExternalLink,
  Star,
  FolderTree,
  Menu,
  IndianRupee,
  ArrowLeft,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { useProducts } from "../context/ProductsContext";
import { CATALOG_CATEGORIES, CATALOG_PRODUCTS } from "../data/products";
import { slugify } from "../utils/storeHelpers";
import {
  fetchAllCategoriesAdmin,
  createCategory,
  updateCategory,
  deleteCategory,
  fetchAllProductsAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  fetchOrdersAdmin,
  updateOrderAdmin,
  deleteOrderAdmin,
  fetchEnquiriesAdmin,
  updateEnquiryAdmin,
  deleteEnquiryAdmin,
  fetchAllReviewsAdmin,
  updateReviewAdmin,
  deleteReviewAdmin,
} from "../services/storeApi";

const EMPTY_CATEGORY = {
  name: "",
  slug: "",
  description: "",
  image: "",
  sortOrder: 0,
  isActive: true,
};

const EMPTY_PRODUCT = {
  name: "",
  categoryId: "",
  category: "",
  categoryLabel: "",
  badge: "",
  shortDesc: "",
  ingredientsText: "",
  benefitsText: "",
  usage: "",
  image: "",
  gallery: [],
  isActive: true,
  sortOrder: 0,
  variants: [{ label: "Standard Pack", price: "", mrp: "" }],
};

const ORDER_STATUSES = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"];
const PAYMENT_STATUSES = ["pending", "paid", "refunded"];
const ENQUIRY_STATUSES = ["new", "in_progress", "resolved"];

const STATUS_STYLE = {
  pending: { bg: "#FEF3C7", color: "#92400E" },
  confirmed: { bg: "#DBEAFE", color: "#1E40AF" },
  packed: { bg: "#EDE9FE", color: "#5B21B6" },
  shipped: { bg: "#E0F2FE", color: "#0369A1" },
  delivered: { bg: "#DCFCE7", color: "#166534" },
  cancelled: { bg: "#FEE2E2", color: "#991B1B" },
  paid: { bg: "#DCFCE7", color: "#166534" },
  refunded: { bg: "#F3F4F6", color: "#374151" },
  new: { bg: "#FEF3C7", color: "#92400E" },
  in_progress: { bg: "#DBEAFE", color: "#1E40AF" },
  resolved: { bg: "#DCFCE7", color: "#166534" },
};

const TAB_TITLES = {
  overview: { title: "Dashboard Overview", sub: "Live store summary, revenue & recent orders" },
  categories: { title: "Product Categories", sub: "Organize categories for storefront filtering" },
  products: { title: "Products Catalog", sub: "Add, edit, price & manage Ayurvedic products" },
  orders: { title: "Orders Management", sub: "Update order status, payment & customer deliveries" },
  reviews: { title: "Customer Reviews", sub: "Customer-submitted ratings & reviews per product" },
  enquiries: { title: "Customer Enquiries", sub: "Respond to Contact Us messages" },
};

export default function AdminPage() {
  const { refreshProducts } = useProducts();

  // Auth State
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  // Dashboard State
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [categoriesList, setCategoriesList] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState("");

  // Filters
  const [catSearch, setCatSearch] = useState("");
  const [prodSearch, setProdSearch] = useState("");
  const [prodCatFilter, setProdCatFilter] = useState("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [reviewProductFilter, setReviewProductFilter] = useState("all");
  const [enquiryFilter, setEnquiryFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Category Form Modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState(null);
  const [catForm, setCatForm] = useState(EMPTY_CATEGORY);
  const [savingCat, setSavingCat] = useState(false);
  const [uploadingCatImg, setUploadingCatImg] = useState(false);

  // Product Form Modal
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [prodForm, setProdForm] = useState(EMPTY_PRODUCT);
  const [savingProd, setSavingProd] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [showQuickCat, setShowQuickCat] = useState(false);
  const [quickCatName, setQuickCatName] = useState("");
  const [savingQuickCat, setSavingQuickCat] = useState(false);
  const [syncingCatalog, setSyncingCatalog] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => subscription.unsubscribe();
  }, []);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [cList, pList, oList, eList, rList] = await Promise.all([
        fetchAllCategoriesAdmin(),
        fetchAllProductsAdmin(),
        fetchOrdersAdmin(),
        fetchEnquiriesAdmin(),
        fetchAllReviewsAdmin(),
      ]);
      setCategoriesList(cList);
      setProducts(pList);
      setOrders(oList);
      setEnquiries(eList);
      setReviews(rList);
    } catch (err) {
      showToast(err?.message || "Failed to load admin data.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  const isAuthorized = isSupabaseConfigured && Boolean(session);

  useEffect(() => {
    if (isAuthorized) {
      loadAll();
    }
  }, [isAuthorized, loadAll]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) throw error;
    } catch (err) {
      setLoginError(err?.message || "Invalid email or password.");
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
  };

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.order_status !== "cancelled");
    const revenue = validOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    const pendingOrders = orders.filter((o) => o.order_status === "pending").length;
    const activeProducts = products.filter((p) => p.isActive).length;
    const newEnquiries = enquiries.filter((e) => e.status === "new").length;
    return { revenue, totalOrders: orders.length, pendingOrders, activeProducts, newEnquiries };
  }, [orders, products, enquiries]);

  // Category Handlers
  const openAddCategory = () => {
    setEditingCatId(null);
    setCatForm({ ...EMPTY_CATEGORY, sortOrder: categoriesList.length + 1 });
    setCatModalOpen(true);
  };

  const openEditCategory = (cat) => {
    setEditingCatId(cat.id);
    setCatForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      image: cat.image || "",
      sortOrder: cat.sortOrder || 0,
      isActive: cat.isActive !== false,
    });
    setCatModalOpen(true);
  };

  const handleCatImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      showToast("Please upload a valid image under 5 MB.");
      return;
    }
    setUploadingCatImg(true);
    try {
      const url = await uploadProductImage(file);
      setCatForm((prev) => ({ ...prev, image: url }));
      showToast("Category image uploaded.");
    } catch (err) {
      showToast(err?.message || "Upload failed.");
    } finally {
      setUploadingCatImg(false);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    setSavingCat(true);
    try {
      const payload = {
        ...catForm,
        slug: catForm.slug.trim() || slugify(catForm.name),
      };
      if (editingCatId) {
        await updateCategory(editingCatId, payload);
        showToast("Category updated!");
      } else {
        await createCategory(payload);
        showToast("New category added!");
      }
      setCatModalOpen(false);
      await Promise.all([loadAll(), refreshProducts()]);
    } catch (err) {
      showToast(err?.message || "Failed to save category.");
    } finally {
      setSavingCat(false);
    }
  };

  const handleToggleCategoryActive = async (cat) => {
    try {
      await updateCategory(cat.id, { ...cat, isActive: !cat.isActive });
      showToast(`${cat.name} is now ${!cat.isActive ? "Active" : "Hidden"}.`);
      await Promise.all([loadAll(), refreshProducts()]);
    } catch (err) {
      showToast(err?.message || "Failed to update category.");
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await deleteCategory(cat.id);
      showToast("Category deleted.");
      await Promise.all([loadAll(), refreshProducts()]);
    } catch (err) {
      showToast(err?.message || "Failed to delete category.");
    }
  };

  // Product Handlers
  const openAddProduct = () => {
    setEditingId(null);
    const firstCat = categoriesList[0];
    setShowQuickCat(categoriesList.length === 0);
    setQuickCatName("");
    setProdForm({
      ...EMPTY_PRODUCT,
      categoryId: firstCat?.id || "",
      category: firstCat?.slug || "",
      categoryLabel: firstCat?.name || "",
      sortOrder: products.length + 1,
    });
    setProdModalOpen(true);
  };

  const openEditProduct = (prod) => {
    setEditingId(prod.id);
    setShowQuickCat(false);
    setQuickCatName("");
    const matchedCat =
      categoriesList.find((c) => c.id === prod.categoryId) ||
      categoriesList.find((c) => c.slug === prod.category);
    setProdForm({
      name: prod.name,
      categoryId: matchedCat?.id || prod.categoryId || "",
      category: matchedCat?.slug || prod.category || "",
      categoryLabel: matchedCat?.name || prod.categoryLabel || "",
      badge: prod.badge || "",
      shortDesc: prod.shortDesc || "",
      ingredientsText: (prod.ingredients || []).join(", "),
      benefitsText: (prod.benefits || []).join("\n"),
      usage: prod.usage || "",
      image: prod.image || "",
      gallery: Array.isArray(prod.gallery) ? prod.gallery : [],
      isActive: prod.isActive !== false,
      sortOrder: prod.sortOrder || 0,
      variants:
        prod.variants?.length > 0
          ? prod.variants.map((v) => ({ ...v }))
          : [{ label: "Standard Pack", price: "", mrp: "" }],
    });
    setProdModalOpen(true);
  };

  const handleQuickCreateCategory = async () => {
    const trimmed = quickCatName.trim();
    if (!trimmed) {
      showToast("Enter a category name first.");
      return;
    }
    setSavingQuickCat(true);
    try {
      const created = await createCategory({
        name: trimmed,
        slug: slugify(trimmed),
        sortOrder: categoriesList.length + 1,
        isActive: true,
      });
      setCategoriesList((prev) => [...prev, created]);
      setProdForm((prev) => ({
        ...prev,
        categoryId: created.id,
        category: created.slug,
        categoryLabel: created.name,
      }));
      setQuickCatName("");
      setShowQuickCat(false);
      showToast(`Category "${created.name}" created & selected!`);
      refreshProducts();
    } catch (err) {
      showToast(err?.message || "Failed to create category.");
    } finally {
      setSavingQuickCat(false);
    }
  };

  const handleSyncCatalogToSupabase = async () => {
    setSyncingCatalog(true);
    try {
      const existingCats = await fetchAllCategoriesAdmin();
      const catBySlug = new Map(existingCats.map((c) => [c.slug, c]));

      for (const cat of CATALOG_CATEGORIES) {
        if (!catBySlug.has(cat.slug)) {
          const created = await createCategory(cat);
          catBySlug.set(created.slug, created);
        }
      }

      const existingProds = await fetchAllProductsAdmin();
      const prodSlugs = new Set(existingProds.map((p) => p.slug));

      let added = 0;
      for (const prod of CATALOG_PRODUCTS) {
        if (!prodSlugs.has(prod.slug)) {
          const matchedCat = catBySlug.get(prod.category);
          await createProduct({
            ...prod,
            categoryId: matchedCat?.id || null,
          });
          added += 1;
        }
      }

      showToast(
        added > 0
          ? `Imported ${added} product${added === 1 ? "" : "s"} & categories to Supabase!`
          : "All 6 catalog products are already synced in Supabase."
      );
      await Promise.all([loadAll(), refreshProducts()]);
    } catch (err) {
      showToast(err?.message || "Failed to sync catalog to Supabase.");
    } finally {
      setSyncingCatalog(false);
    }
  };

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Image size must be under 5 MB.");
      return;
    }
    setUploadingImg(true);
    try {
      const url = await uploadProductImage(file);
      setProdForm((prev) => ({ ...prev, image: url }));
      showToast("Product image uploaded.");
    } catch (err) {
      showToast(err?.message || "Image upload failed.");
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const cleanVariants = prodForm.variants
      .filter((v) => v.label.trim())
      .map((v) => {
        const price = Number(v.price) || 0;
        const mrp = Math.max(price, Number(v.mrp) || price);
        return { label: v.label.trim(), price, mrp };
      });
    if (cleanVariants.length === 0 || cleanVariants.some((v) => v.price <= 0)) {
      showToast("Add at least one pack variant with a valid price > ₹0.");
      return;
    }
    if (!prodForm.categoryLabel.trim() && !prodForm.category.trim()) {
      showToast("Please select or enter a product category.");
      return;
    }
    setSavingProd(true);
    try {
      const catSlug = prodForm.category.trim() || slugify(prodForm.categoryLabel);
      const catLabel = prodForm.categoryLabel.trim() || prodForm.category.trim();
      const payload = {
        name: prodForm.name,
        categoryId: prodForm.categoryId || null,
        category: catSlug,
        categoryLabel: catLabel,
        badge: prodForm.badge,
        shortDesc: prodForm.shortDesc,
        ingredients: prodForm.ingredientsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        benefits: prodForm.benefitsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        usage: prodForm.usage,
        image: prodForm.image,
        gallery: prodForm.gallery || [],
        isActive: prodForm.isActive,
        sortOrder: Number(prodForm.sortOrder),
        variants: cleanVariants,
      };

      if (editingId) {
        await updateProduct(editingId, payload);
        showToast("Product updated successfully!");
      } else {
        await createProduct(payload);
        showToast("New product added!");
      }
      setProdModalOpen(false);
      await Promise.all([loadAll(), refreshProducts()]);
    } catch (err) {
      showToast(err?.message || "Failed to save product.");
    } finally {
      setSavingProd(false);
    }
  };

  const handleDeleteProduct = async (prod) => {
    if (!window.confirm(`Delete "${prod.name}" permanently?`)) return;
    try {
      await deleteProduct(prod.id);
      showToast("Product deleted.");
      await Promise.all([loadAll(), refreshProducts()]);
    } catch (err) {
      showToast(err?.message || "Could not delete product.");
    }
  };

  const handleToggleProductActive = async (prod) => {
    try {
      await updateProduct(prod.id, { ...prod, isActive: !prod.isActive });
      showToast(`${prod.name} is now ${!prod.isActive ? "Active" : "Hidden"}.`);
      await Promise.all([loadAll(), refreshProducts()]);
    } catch (err) {
      showToast(err?.message || "Failed to update product status.");
    }
  };

  // Order Handlers
  const handleOrderStatusChange = async (orderId, order_status) => {
    try {
      await updateOrderAdmin(orderId, { order_status });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, order_status } : o)));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, order_status }));
      }
      showToast(`Order marked as ${order_status}.`);
    } catch (err) {
      showToast(err?.message || "Failed to update order.");
    }
  };

  const handlePaymentStatusChange = async (orderId, payment_status) => {
    try {
      await updateOrderAdmin(orderId, { payment_status });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, payment_status } : o)));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, payment_status }));
      }
      showToast(`Payment status updated to ${payment_status}.`);
    } catch (err) {
      showToast(err?.message || "Failed to update payment status.");
    }
  };

  const handleDeleteOrder = async (order) => {
    if (!window.confirm(`Delete order ${order.order_number}?`)) return;
    try {
      await deleteOrderAdmin(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      if (selectedOrder?.id === order.id) setSelectedOrder(null);
      showToast("Order deleted.");
    } catch (err) {
      showToast(err?.message || "Failed to delete order.");
    }
  };

  // Enquiry Handlers
  const handleEnquiryStatus = async (id, status) => {
    try {
      await updateEnquiryAdmin(id, { status });
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      showToast(`Enquiry marked ${status}.`);
    } catch (err) {
      showToast(err?.message || "Failed to update enquiry.");
    }
  };

  const handleDeleteEnquiry = async (id) => {
    if (!window.confirm("Delete this enquiry?")) return;
    try {
      await deleteEnquiryAdmin(id);
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      showToast("Enquiry deleted.");
    } catch (err) {
      showToast(err?.message || "Failed to delete enquiry.");
    }
  };

  // Review Moderation Handlers (Reviews are submitted by customers per product)
  const handleToggleReviewApproved = async (rev) => {
    try {
      await updateReviewAdmin(rev.id, { is_approved: !rev.is_approved });
      showToast(`Review ${!rev.is_approved ? "approved" : "hidden"}.`);
      await Promise.all([loadAll(), refreshProducts()]);
    } catch (err) {
      showToast(err?.message || "Failed to update review.");
    }
  };

  const handleDeleteReview = async (id) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await deleteReviewAdmin(id);
      showToast("Review deleted.");
      await Promise.all([loadAll(), refreshProducts()]);
    } catch (err) {
      showToast(err?.message || "Failed to delete review.");
    }
  };

  const filteredCategories = categoriesList.filter(
    (c) =>
      c.name.toLowerCase().includes(catSearch.toLowerCase()) ||
      c.slug.toLowerCase().includes(catSearch.toLowerCase())
  );

  const filteredProducts = products.filter((p) => {
    const matchesCat = prodCatFilter === "all" || p.category === prodCatFilter;
    const matchesQ =
      p.name.toLowerCase().includes(prodSearch.toLowerCase()) ||
      p.categoryLabel.toLowerCase().includes(prodSearch.toLowerCase());
    return matchesCat && matchesQ;
  });

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === "all" || o.order_status === orderStatusFilter;
    const q = orderSearch.toLowerCase();
    const matchesQ =
      !q ||
      (o.order_number || "").toLowerCase().includes(q) ||
      (o.customer_name || "").toLowerCase().includes(q) ||
      (o.customer_phone || "").toLowerCase().includes(q);
    return matchesStatus && matchesQ;
  });

  const filteredEnquiries = enquiries.filter(
    (e) => enquiryFilter === "all" || e.status === enquiryFilter
  );

  const filteredReviews = reviews.filter(
    (r) => reviewProductFilter === "all" || r.product_id === reviewProductFilter
  );

  if (authLoading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f3f5f2", color: "#525252" }}>
        Checking admin session...
      </div>
    );
  }

  // Dedicated Admin Login Screen
  if (!isAuthorized) {
    return (
      <section
        style={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #1b2e04 0%, #2d4820 55%, #3d5f39 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px 16px",
        }}
      >
        <div
          style={{
            maxWidth: 430,
            width: "100%",
            background: "#FFFFFF",
            borderRadius: 20,
            padding: "34px 30px",
            boxShadow: "0 20px 50px rgba(0,0,0,0.28)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <img
              src="/logo.png"
              alt="Ayuvela Ayurveda"
              style={{
                width: 68,
                height: 68,
                margin: "0 auto 12px",
                borderRadius: "50%",
                border: "2px solid #e5e1d4",
                objectFit: "contain",
                padding: 3,
              }}
            />
            <h1 style={{ fontSize: 22, fontWeight: 900, color: "#1B2E04" }}>
              Ayuvela Admin Console
            </h1>
            <p style={{ fontSize: 13.5, color: "#525252", marginTop: 4 }}>
              Sign in with your Supabase administrator account
            </p>
          </div>

          {!isSupabaseConfigured ? (
            <div
              style={{
                background: "#FEF9C3",
                border: "1px solid #FDE047",
                borderRadius: 12,
                padding: 16,
                fontSize: 13,
                color: "#713F12",
                lineHeight: 1.6,
              }}
            >
              <strong>Supabase Configuration Required:</strong>
              <ol style={{ paddingLeft: 18, marginTop: 8 }}>
                <li>Run <code>supabase/schema.sql</code> in Supabase SQL Editor.</li>
                <li>Create an Admin user in Supabase &rarr; Authentication &rarr; Users.</li>
                <li>Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code>.</li>
              </ol>
            </div>
          ) : (
            <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {loginError && (
                <div
                  style={{
                    background: "#fef2f2",
                    color: "#b91c1c",
                    padding: "9px 12px",
                    borderRadius: 8,
                    fontSize: 13,
                  }}
                >
                  {loginError}
                </div>
              )}

              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  className="form-input"
                  placeholder="admin@ayuvelaayurveda.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>
                  Password
                </label>
                <input
                  type="password"
                  required
                  className="form-input"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>

              <button type="submit" disabled={loginBusy} className="btn-sage-pill" style={{ width: "100%", marginTop: 4 }}>
                <Lock size={15} /> {loginBusy ? "Signing In..." : "Sign In to Dashboard"}
              </button>
            </form>
          )}

          <div style={{ textAlign: "center", marginTop: 18 }}>
            <Link
              to="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 13,
                fontWeight: 600,
                color: "#3D5F39",
              }}
            >
              <ArrowLeft size={14} /> Back to Storefront
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const navItems = [
    { id: "overview", label: "Dashboard", icon: <LayoutDashboard size={17} />, count: null },
    { id: "categories", label: "Categories", icon: <FolderTree size={17} />, count: categoriesList.length },
    { id: "products", label: "Products", icon: <Package size={17} />, count: products.length },
    { id: "orders", label: "Orders", icon: <ShoppingBag size={17} />, count: orders.length },
    { id: "reviews", label: "Customer Reviews", icon: <Star size={17} />, count: reviews.length },
    { id: "enquiries", label: "Enquiries", icon: <MessageSquare size={17} />, count: enquiries.length },
  ];

  const currentHeader = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  return (
    <div className="admin-shell">
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 20,
            right: 20,
            zIndex: 140,
            background: "#1B2E04",
            color: "#FFFFFF",
            padding: "10px 18px",
            borderRadius: 10,
            fontSize: 13.5,
            fontWeight: 600,
            boxShadow: "0 10px 24px rgba(0,0,0,0.22)",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <CheckCircle2 size={16} color="#FFDE4B" />
          {toast}
        </div>
      )}

      {sidebarOpen && (
        <div className="admin-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      {/* LEFT DASHBOARD SIDEBAR */}
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div>
          <div className="admin-sidebar-brand">
            <img src="/logo.png" alt="Ayuvela" />
            <div>
              <div style={{ fontWeight: 900, fontSize: 15, letterSpacing: 0.6 }}>AYUVELA</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.68)", fontWeight: 600 }}>
                Admin Dashboard
              </div>
            </div>
          </div>

          <nav className="admin-sidebar-nav" aria-label="Admin navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-item ${activeTab === item.id ? "active" : ""}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.count !== null && <span className="admin-nav-badge">{item.count}</span>}
              </button>
            ))}
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <div
            style={{
              fontSize: 11.5,
              color: "rgba(255,255,255,0.7)",
              padding: "6px 10px",
              wordBreak: "break-all",
            }}
          >
            {session?.user?.email}
          </div>

          <Link
            to="/"
            className="admin-nav-item"
            style={{ background: "rgba(255,255,255,0.06)" }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
              <ExternalLink size={16} /> View Storefront
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="admin-nav-item"
            style={{ color: "#FCA5A5" }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
              <LogOut size={16} /> Sign Out
            </span>
          </button>
        </div>
      </aside>

      {/* RIGHT MAIN WORKSPACE */}
      <div className="admin-main-area">
        <header className="admin-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 style={{ fontSize: 19, fontWeight: 800, color: "#1B2E04", lineHeight: 1.2 }}>
                {currentHeader.title}
              </h1>
              <p style={{ fontSize: 12.5, color: "#6b7280" }}>{currentHeader.sub}</p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span
              style={{
                background: "#DCFCE7",
                color: "#166534",
                fontSize: 11.5,
                fontWeight: 700,
                padding: "4px 10px",
                borderRadius: 999,
              }}
            >
              ● Supabase Live
            </span>
            <button
              type="button"
              onClick={loadAll}
              className="btn-sage-outline-pill"
              style={{ padding: "7px 14px", fontSize: 12.5 }}
            >
              <RefreshCw size={14} /> {loadingData ? "Syncing..." : "Refresh"}
            </button>
            <button
              type="button"
              onClick={openAddProduct}
              className="btn-sage-pill"
              style={{ padding: "8px 16px", fontSize: 12.5 }}
            >
              <Plus size={15} /> Add Product
            </button>
          </div>
        </header>

        <main className="admin-content">
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div>
              <div className="admin-kpi-grid">
                {[
                  {
                    label: "Total Revenue",
                    val: `₹${stats.revenue.toLocaleString()}`,
                    sub: "Excludes cancelled orders",
                    icon: <IndianRupee size={20} />,
                  },
                  {
                    label: "Orders",
                    val: stats.totalOrders,
                    sub: `${stats.pendingOrders} pending confirmation`,
                    icon: <ShoppingBag size={20} />,
                  },
                  {
                    label: "Catalog",
                    val: `${stats.activeProducts} / ${products.length}`,
                    sub: `${categoriesList.length} categories configured`,
                    icon: <Package size={20} />,
                  },
                  {
                    label: "Feedback & Support",
                    val: `${reviews.length} / ${stats.newEnquiries}`,
                    sub: `${reviews.length} reviews • ${stats.newEnquiries} new enquiries`,
                    icon: <Star size={20} />,
                  },
                ].map((kpi) => (
                  <div key={kpi.label} className="admin-kpi-card">
                    <div>
                      <div style={{ fontSize: 12.5, color: "#525252", fontWeight: 700 }}>
                        {kpi.label}
                      </div>
                      <div style={{ fontSize: 26, fontWeight: 900, color: "#1B2E04", margin: "4px 0" }}>
                        {kpi.val}
                      </div>
                      <div style={{ fontSize: 12, color: "#6b7280" }}>{kpi.sub}</div>
                    </div>
                    <div className="admin-kpi-icon">{kpi.icon}</div>
                  </div>
                ))}
              </div>

              <div className="admin-card" style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
                  <h2 style={{ fontSize: 16.5, fontWeight: 800 }}>Quick Actions</h2>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button type="button" className="btn-sage-pill" onClick={openAddCategory}>
                    <Plus size={15} /> New Category
                  </button>
                  <button type="button" className="btn-sage-outline-pill" onClick={openAddProduct}>
                    <Plus size={15} /> New Product
                  </button>
                  <button
                    type="button"
                    className="btn-sage-outline-pill"
                    onClick={() => setActiveTab("orders")}
                  >
                    Manage Orders ({stats.pendingOrders} Pending)
                  </button>
                  <button
                    type="button"
                    className="btn-sage-outline-pill"
                    onClick={() => setActiveTab("reviews")}
                  >
                    <Star size={15} /> View Customer Reviews ({reviews.length})
                  </button>
                  {products.length === 0 && (
                    <button
                      type="button"
                      className="btn-sage-pill"
                      disabled={syncingCatalog}
                      onClick={handleSyncCatalogToSupabase}
                    >
                      <Upload size={15} />{" "}
                      {syncingCatalog ? "Importing Catalog..." : "Import 6 Labelled Products to Supabase"}
                    </button>
                  )}
                </div>
              </div>

              <div className="admin-card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 14,
                  }}
                >
                  <h2 style={{ fontSize: 16.5, fontWeight: 800 }}>Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    style={{ fontSize: 13, fontWeight: 700, color: "#3D5F39" }}
                  >
                    View All Orders &rarr;
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p style={{ fontSize: 14, color: "#6b7280" }}>
                    No orders yet. Orders placed from checkout will appear here live.
                  </p>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                      <thead>
                        <tr style={{ borderBottom: "1px solid #e5e1d4", textAlign: "left", color: "#525252" }}>
                          <th style={{ padding: "10px 8px" }}>Order ID</th>
                          <th style={{ padding: "10px 8px" }}>Customer</th>
                          <th style={{ padding: "10px 8px" }}>Total</th>
                          <th style={{ padding: "10px 8px" }}>Status</th>
                          <th style={{ padding: "10px 8px", textAlign: "right" }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 6).map((o) => (
                          <tr key={o.id} style={{ borderBottom: "1px solid #f3f0e9" }}>
                            <td style={{ padding: "10px 8px", fontWeight: 800 }}>{o.order_number}</td>
                            <td style={{ padding: "10px 8px" }}>
                              {o.customer_name} <span style={{ color: "#6b7280" }}>({o.customer_phone})</span>
                            </td>
                            <td style={{ padding: "10px 8px", fontWeight: 700 }}>₹{o.total_amount}</td>
                            <td style={{ padding: "10px 8px" }}>
                              <span
                                style={{
                                  ...(STATUS_STYLE[o.order_status] || STATUS_STYLE.pending),
                                  padding: "3px 10px",
                                  borderRadius: 999,
                                  fontSize: 11.5,
                                  fontWeight: 700,
                                  textTransform: "capitalize",
                                }}
                              >
                                {o.order_status}
                              </span>
                            </td>
                            <td style={{ padding: "10px 8px", textAlign: "right" }}>
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(o)}
                                style={{
                                  padding: "5px 12px",
                                  borderRadius: 8,
                                  background: "#FBF8EC",
                                  border: "1px solid #d4cec4",
                                  fontSize: 12,
                                  fontWeight: 700,
                                }}
                              >
                                Manage
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CATEGORIES TAB */}
          {activeTab === "categories" && (
            <div className="admin-card">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 18,
                }}
              >
                <div style={{ position: "relative", flex: "1 1 240px", maxWidth: 340 }}>
                  <Search
                    size={16}
                    color="#6b7280"
                    style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: 36 }}
                    placeholder="Search categories..."
                    value={catSearch}
                    onChange={(e) => setCatSearch(e.target.value)}
                  />
                </div>
                <button type="button" className="btn-sage-pill" onClick={openAddCategory}>
                  <Plus size={16} /> Add Category
                </button>
              </div>

              {filteredCategories.length === 0 ? (
                <p style={{ fontSize: 14, color: "#6b7280" }}>
                  No categories found. Click &ldquo;Add Category&rdquo; to create your first product category.
                </p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                    <thead>
                      <tr style={{ borderBottom: "1.5px solid #e5e1d4", textAlign: "left", color: "#525252" }}>
                        <th style={{ padding: "10px 8px" }}>Category</th>
                        <th style={{ padding: "10px 8px" }}>Slug</th>
                        <th style={{ padding: "10px 8px" }}>Products</th>
                        <th style={{ padding: "10px 8px" }}>Visibility</th>
                        <th style={{ padding: "10px 8px", textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCategories.map((cat) => {
                        const prodCount = products.filter((p) => p.category === cat.slug).length;
                        return (
                          <tr key={cat.id} style={{ borderBottom: "1px solid #f3f0e9" }}>
                            <td style={{ padding: "12px 8px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                {cat.image ? (
                                  <img
                                    src={cat.image}
                                    alt={cat.name}
                                    style={{ width: 42, height: 42, borderRadius: 8, objectFit: "cover" }}
                                  />
                                ) : (
                                  <div
                                    style={{
                                      width: 42,
                                      height: 42,
                                      borderRadius: 8,
                                      background: "#FBF8EC",
                                      border: "1px solid #d4cec4",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      fontSize: 10,
                                      fontWeight: 700,
                                      color: "#3D5F39",
                                    }}
                                  >
                                    CAT
                                  </div>
                                )}
                                <div>
                                  <div style={{ fontWeight: 700 }}>{cat.name}</div>
                                  {cat.description && (
                                    <div style={{ fontSize: 12, color: "#6b7280" }}>{cat.description}</div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: "12px 8px", fontFamily: "monospace", fontSize: 12.5 }}>
                              {cat.slug}
                            </td>
                            <td style={{ padding: "12px 8px" }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setProdCatFilter(cat.slug);
                                  setActiveTab("products");
                                }}
                                style={{
                                  background: "#FBF8EC",
                                  border: "1px solid #d4cec4",
                                  padding: "4px 10px",
                                  borderRadius: 999,
                                  fontSize: 12,
                                  fontWeight: 700,
                                  color: "#1B2E04",
                                }}
                                title="View products in this category"
                              >
                                {prodCount} product{prodCount === 1 ? "" : "s"} &rarr;
                              </button>
                            </td>
                            <td style={{ padding: "12px 8px" }}>
                              <button
                                type="button"
                                onClick={() => handleToggleCategoryActive(cat)}
                                style={{
                                  background: cat.isActive ? "#DCFCE7" : "#F3F4F6",
                                  color: cat.isActive ? "#166534" : "#4B5563",
                                  padding: "4px 12px",
                                  borderRadius: 999,
                                  fontSize: 12,
                                  fontWeight: 700,
                                }}
                              >
                                {cat.isActive ? "Active" : "Hidden"}
                              </button>
                            </td>
                            <td style={{ padding: "12px 8px", textAlign: "right" }}>
                              <div style={{ display: "inline-flex", gap: 8 }}>
                                <button
                                  type="button"
                                  onClick={() => openEditCategory(cat)}
                                  style={{
                                    padding: "6px 10px",
                                    borderRadius: 8,
                                    background: "#FBF8EC",
                                    border: "1px solid #d4cec4",
                                  }}
                                  title="Edit Category"
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCategory(cat)}
                                  style={{
                                    padding: "6px 10px",
                                    borderRadius: 8,
                                    background: "#FEF2F2",
                                    color: "#B91C1C",
                                    border: "1px solid #FECACA",
                                  }}
                                  title="Delete Category"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* PRODUCTS TAB */}
          {activeTab === "products" && (
            <div className="admin-card">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 12,
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 18,
                }}
              >
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", flex: "1 1 320px" }}>
                  <div style={{ position: "relative", flex: "1 1 220px", maxWidth: 320 }}>
                    <Search
                      size={16}
                      color="#6b7280"
                      style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}
                    />
                    <input
                      type="text"
                      className="form-input"
                      style={{ paddingLeft: 36 }}
                      placeholder="Search products..."
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                    />
                  </div>
                  <select
                    className="form-input"
                    style={{ width: "auto", minWidth: 170 }}
                    value={prodCatFilter}
                    onChange={(e) => setProdCatFilter(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    {categoriesList.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button type="button" className="btn-sage-pill" onClick={openAddProduct}>
                  <Plus size={17} /> Add New Product
                </button>
              </div>

              {filteredProducts.length === 0 ? (
                <div style={{ textAlign: "center", padding: "28px 16px" }}>
                  <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 14 }}>
                    {products.length === 0
                      ? "Your Supabase products table is currently empty. Import the 6 verified Ayuvela products with one click or add a new product manually."
                      : "No products match your filter."}
                  </p>
                  {products.length === 0 && (
                    <button
                      type="button"
                      className="btn-sage-pill"
                      disabled={syncingCatalog}
                      onClick={handleSyncCatalogToSupabase}
                    >
                      <Upload size={15} />{" "}
                      {syncingCatalog ? "Importing..." : "Import 6 Labelled Products to Supabase"}
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                    <thead>
                      <tr style={{ borderBottom: "1.5px solid #e5e1d4", textAlign: "left", color: "#525252" }}>
                        <th style={{ padding: "10px 8px" }}>Product</th>
                        <th style={{ padding: "10px 8px" }}>Category</th>
                        <th style={{ padding: "10px 8px" }}>Rating</th>
                        <th style={{ padding: "10px 8px" }}>Packs &amp; Price</th>
                        <th style={{ padding: "10px 8px" }}>Visibility</th>
                        <th style={{ padding: "10px 8px", textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p.id} style={{ borderBottom: "1px solid #f3f0e9" }}>
                          <td style={{ padding: "12px 8px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              {p.image ? (
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  style={{ width: 46, height: 46, borderRadius: 8, objectFit: "cover" }}
                                />
                              ) : (
                                <div
                                  style={{
                                    width: 46,
                                    height: 46,
                                    borderRadius: 8,
                                    background: "#FBF8EC",
                                    border: "1px solid #d4cec4",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 10,
                                    fontWeight: 700,
                                    color: "#3D5F39",
                                  }}
                                >
                                  IMG
                                </div>
                              )}
                              <div>
                                <div style={{ fontWeight: 700 }}>{p.name}</div>
                                <div style={{ fontSize: 11.5, color: "#6b7280" }}>{p.badge}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "12px 8px" }}>{p.categoryLabel}</td>
                          <td style={{ padding: "12px 8px", fontWeight: 700 }}>
                            {Number(p.reviewsCount || 0) > 0
                              ? `★ ${Number(p.rating).toFixed(1)} (${p.reviewsCount})`
                              : "No user reviews"}
                          </td>
                          <td style={{ padding: "12px 8px" }}>
                            {p.variants.map((v) => (
                              <div key={v.label} style={{ fontSize: 12.5 }}>
                                {v.label}: <strong>₹{v.price}</strong>{" "}
                                <span style={{ color: "#9ca3af", textDecoration: "line-through" }}>
                                  ₹{v.mrp}
                                </span>
                              </div>
                            ))}
                          </td>
                          <td style={{ padding: "12px 8px" }}>
                            <button
                              type="button"
                              onClick={() => handleToggleProductActive(p)}
                              style={{
                                background: p.isActive ? "#DCFCE7" : "#F3F4F6",
                                color: p.isActive ? "#166534" : "#4B5563",
                                padding: "4px 12px",
                                borderRadius: 999,
                                fontSize: 12,
                                fontWeight: 700,
                              }}
                            >
                              {p.isActive ? "Active" : "Hidden"}
                            </button>
                          </td>
                          <td style={{ padding: "12px 8px", textAlign: "right" }}>
                            <div style={{ display: "inline-flex", gap: 8 }}>
                              <button
                                type="button"
                                onClick={() => openEditProduct(p)}
                                title="Edit Product"
                                style={{
                                  padding: "6px 10px",
                                  borderRadius: 8,
                                  background: "#FBF8EC",
                                  border: "1px solid #d4cec4",
                                }}
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p)}
                                title="Delete Product"
                                style={{
                                  padding: "6px 10px",
                                  borderRadius: 8,
                                  background: "#FEF2F2",
                                  color: "#B91C1C",
                                  border: "1px solid #FECACA",
                                }}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === "orders" && (
            <div className="admin-card">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 12,
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 18,
                }}
              >
                <div style={{ position: "relative", flex: "1 1 240px", maxWidth: 360 }}>
                  <Search
                    size={16}
                    color="#6b7280"
                    style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: 36 }}
                    placeholder="Search Order ID, customer name, or phone..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                  />
                </div>

                <select
                  className="form-input"
                  style={{ width: "auto", minWidth: 180 }}
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.charAt(0).toUpperCase() + st.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {filteredOrders.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 16px", color: "#6b7280" }}>
                  No orders matching this filter.
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                    <thead>
                      <tr style={{ borderBottom: "1.5px solid #e5e1d4", textAlign: "left", color: "#525252" }}>
                        <th style={{ padding: "10px 8px" }}>Order ID</th>
                        <th style={{ padding: "10px 8px" }}>Customer</th>
                        <th style={{ padding: "10px 8px" }}>Items &amp; Total</th>
                        <th style={{ padding: "10px 8px" }}>Payment</th>
                        <th style={{ padding: "10px 8px" }}>Order Status</th>
                        <th style={{ padding: "10px 8px", textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((o) => (
                        <tr key={o.id} style={{ borderBottom: "1px solid #f3f0e9" }}>
                          <td style={{ padding: "12px 8px" }}>
                            <div style={{ fontWeight: 800 }}>{o.order_number}</div>
                            <div style={{ fontSize: 11.5, color: "#6b7280" }}>
                              {o.created_at ? new Date(o.created_at).toLocaleDateString("en-IN") : ""}
                            </div>
                          </td>
                          <td style={{ padding: "12px 8px" }}>
                            <div style={{ fontWeight: 700 }}>{o.customer_name}</div>
                            <div style={{ fontSize: 12, color: "#525252" }}>{o.customer_phone}</div>
                            <div style={{ fontSize: 11.5, color: "#6b7280" }}>
                              {o.city}, {o.pincode}
                            </div>
                          </td>
                          <td style={{ padding: "12px 8px" }}>
                            <div style={{ fontWeight: 800 }}>₹{o.total_amount}</div>
                            <div style={{ fontSize: 12, color: "#525252" }}>
                              {(o.items || []).length} item(s)
                            </div>
                          </td>
                          <td style={{ padding: "12px 8px" }}>
                            <div style={{ fontSize: 12, marginBottom: 4 }}>{o.payment_method}</div>
                            <select
                              className="form-input"
                              style={{ padding: "4px 8px", fontSize: 12, width: "auto" }}
                              value={o.payment_status}
                              onChange={(e) => handlePaymentStatusChange(o.id, e.target.value)}
                            >
                              {PAYMENT_STATUSES.map((ps) => (
                                <option key={ps} value={ps}>
                                  {ps}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td style={{ padding: "12px 8px" }}>
                            <select
                              className="form-input"
                              style={{
                                padding: "5px 10px",
                                fontSize: 12.5,
                                fontWeight: 700,
                                width: "auto",
                                ...(STATUS_STYLE[o.order_status] || STATUS_STYLE.pending),
                              }}
                              value={o.order_status}
                              onChange={(e) => handleOrderStatusChange(o.id, e.target.value)}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td style={{ padding: "12px 8px", textAlign: "right" }}>
                            <div style={{ display: "inline-flex", gap: 6 }}>
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(o)}
                                style={{
                                  padding: "6px 10px",
                                  borderRadius: 8,
                                  background: "#FBF8EC",
                                  border: "1px solid #d4cec4",
                                  fontSize: 12,
                                  fontWeight: 700,
                                }}
                              >
                                Details
                              </button>
                              <a
                                href={`https://wa.me/${(o.customer_phone || "").replace(/\D/g, "")}?text=${encodeURIComponent(
                                  `Hello ${o.customer_name}, update on your Ayuvela Ayurveda order ${o.order_number}: Current status is *${o.order_status.toUpperCase()}*.`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                title="Message Customer on WhatsApp"
                                style={{
                                  padding: "6px 8px",
                                  borderRadius: 8,
                                  background: "#DCFCE7",
                                  color: "#166534",
                                  display: "inline-flex",
                                  alignItems: "center",
                                }}
                              >
                                <MessageCircle size={15} />
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDeleteOrder(o)}
                                title="Delete Order"
                                style={{
                                  padding: "6px 8px",
                                  borderRadius: 8,
                                  background: "#FEF2F2",
                                  color: "#B91C1C",
                                }}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* CUSTOMER REVIEWS MODERATION TAB (Submitted per product by customers) */}
          {activeTab === "reviews" && (
            <div className="admin-card">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 18,
                }}
              >
                <p style={{ fontSize: 13.5, color: "#6b7280" }}>
                  Ratings and reviews are submitted directly by customers on each product page. Approved reviews automatically update that product&apos;s rating.
                </p>
                <select
                  className="form-input"
                  style={{ width: "auto", minWidth: 220 }}
                  value={reviewProductFilter}
                  onChange={(e) => setReviewProductFilter(e.target.value)}
                >
                  <option value="all">All Products ({reviews.length})</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {filteredReviews.length === 0 ? (
                <p style={{ fontSize: 14, color: "#6b7280" }}>
                  No customer reviews yet. When shoppers rate or review a product on the storefront, their feedback will appear here.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {filteredReviews.map((rev) => (
                    <div
                      key={rev.id}
                      style={{
                        border: "1px solid #e5e1d4",
                        borderRadius: 12,
                        padding: 16,
                        background: "#FBF8EC",
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        gap: 12,
                      }}
                    >
                      <div style={{ flex: "1 1 320px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                          <span
                            style={{
                              fontSize: 11.5,
                              fontWeight: 800,
                              background: "#FFFFFF",
                              border: "1px solid #d4cec4",
                              padding: "2px 8px",
                              borderRadius: 999,
                              color: "#1B2E04",
                            }}
                          >
                            {rev.products?.name || "Product"}
                          </span>
                          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                fill={i < rev.rating ? "#FFDE4B" : "none"}
                                color={i < rev.rating ? "#C9A24D" : "#9ca3af"}
                              />
                            ))}
                          </div>
                          <strong>{rev.reviewer_name}</strong>
                          {rev.reviewer_city && (
                            <span style={{ fontSize: 12, color: "#6b7280" }}>({rev.reviewer_city})</span>
                          )}
                        </div>
                        {rev.title && (
                          <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 2 }}>{rev.title}</div>
                        )}
                        <p style={{ fontSize: 13.5, color: "#1f2937" }}>{rev.comment}</p>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => handleToggleReviewApproved(rev)}
                          style={{
                            background: rev.is_approved ? "#DCFCE7" : "#F3F4F6",
                            color: rev.is_approved ? "#166534" : "#4B5563",
                            padding: "5px 12px",
                            borderRadius: 999,
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          {rev.is_approved ? "Approved" : "Hidden"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev.id)}
                          style={{
                            padding: "7px 9px",
                            borderRadius: 8,
                            background: "#FEF2F2",
                            color: "#B91C1C",
                          }}
                          title="Delete Review"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ENQUIRIES TAB */}
          {activeTab === "enquiries" && (
            <div className="admin-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  marginBottom: 16,
                }}
              >
                <h2 style={{ fontSize: 17, fontWeight: 800 }}>Customer Messages</h2>
                <select
                  className="form-input"
                  style={{ width: "auto", minWidth: 160 }}
                  value={enquiryFilter}
                  onChange={(e) => setEnquiryFilter(e.target.value)}
                >
                  <option value="all">All Enquiries</option>
                  {ENQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {filteredEnquiries.length === 0 ? (
                <p style={{ fontSize: 14, color: "#6b7280" }}>
                  No enquiries matching this filter.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {filteredEnquiries.map((enq) => (
                    <div
                      key={enq.id}
                      style={{
                        border: "1px solid #e5e1d4",
                        borderRadius: 12,
                        padding: 16,
                        background: "#FBF8EC",
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        gap: 12,
                      }}
                    >
                      <div style={{ flex: "1 1 320px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                          <strong>{enq.name}</strong>
                          <span style={{ fontSize: 12.5, color: "#525252" }}>({enq.phone})</span>
                          <span
                            style={{
                              fontSize: 11.5,
                              fontWeight: 700,
                              background: "#FFFFFF",
                              padding: "2px 8px",
                              borderRadius: 999,
                              border: "1px solid #d4cec4",
                            }}
                          >
                            {enq.interest}
                          </span>
                        </div>
                        {enq.email && (
                          <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 6 }}>
                            {enq.email}
                          </div>
                        )}
                        <p style={{ fontSize: 13.5, color: "#1f2937" }}>{enq.message}</p>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <select
                          className="form-input"
                          style={{
                            width: "auto",
                            padding: "6px 10px",
                            fontSize: 12.5,
                            fontWeight: 700,
                            ...(STATUS_STYLE[enq.status] || STATUS_STYLE.new),
                          }}
                          value={enq.status}
                          onChange={(e) => handleEnquiryStatus(enq.id, e.target.value)}
                        >
                          {ENQUIRY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        <a
                          href={`https://wa.me/${(enq.phone || "").replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            padding: "7px 9px",
                            borderRadius: 8,
                            background: "#DCFCE7",
                            color: "#166534",
                            display: "inline-flex",
                          }}
                          title="Reply on WhatsApp"
                        >
                          <MessageCircle size={16} />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleDeleteEnquiry(enq.id)}
                          style={{
                            padding: "7px 9px",
                            borderRadius: 8,
                            background: "#FEF2F2",
                            color: "#B91C1C",
                          }}
                          title="Delete Enquiry"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {prodModalOpen && (
        <div className="modal-backdrop" onClick={() => setProdModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setProdModalOpen(false)}
              aria-label="Close modal"
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: "#f3efe8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X size={18} />
            </button>

            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>
              {editingId ? "Edit Product" : "Add New Product"}
            </h2>

            <form onSubmit={handleSaveProduct} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="form-row-2">
                <div>
                  <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  />
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <label style={{ fontSize: 12.5, fontWeight: 700 }}>
                      Category *
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowQuickCat((v) => !v)}
                      style={{ fontSize: 12, fontWeight: 700, color: "#3D5F39" }}
                    >
                      {showQuickCat ? "Cancel" : "+ Create Category"}
                    </button>
                  </div>
                  <select
                    required
                    className="form-input"
                    value={prodForm.category}
                    onChange={(e) => {
                      const selected = categoriesList.find((c) => c.slug === e.target.value);
                      setProdForm({
                        ...prodForm,
                        categoryId: selected?.id || "",
                        category: selected?.slug || e.target.value,
                        categoryLabel: selected?.name || e.target.value,
                      });
                    }}
                  >
                    <option value="">
                      {categoriesList.length === 0 ? "-- Create a category first --" : "-- Select Category --"}
                    </option>
                    {categoriesList.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>

                  {showQuickCat && (
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        marginTop: 8,
                        padding: 8,
                        borderRadius: 10,
                        background: "#FBF8EC",
                        border: "1px solid #d4cec4",
                      }}
                    >
                      <input
                        type="text"
                        className="form-input"
                        placeholder="New category name (e.g. Superfoods)"
                        value={quickCatName}
                        onChange={(e) => setQuickCatName(e.target.value)}
                      />
                      <button
                        type="button"
                        disabled={savingQuickCat}
                        onClick={handleQuickCreateCategory}
                        className="btn-sage-pill"
                        style={{ padding: "8px 14px", fontSize: 12, flexShrink: 0 }}
                      >
                        {savingQuickCat ? "Adding..." : "Add"}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                  Badge Label (Optional)
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="BESTSELLER"
                  value={prodForm.badge}
                  onChange={(e) => setProdForm({ ...prodForm, badge: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                  Product Image URL or Upload *
                </label>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  {prodForm.image && (
                    <img
                      src={prodForm.image}
                      alt="Preview"
                      style={{ width: 52, height: 52, borderRadius: 8, objectFit: "cover", border: "1px solid #d4cec4" }}
                    />
                  )}
                  <input
                    type="text"
                    required
                    placeholder="https://... or upload image"
                    className="form-input"
                    style={{ flex: 1 }}
                    value={prodForm.image}
                    onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                  />
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "9px 14px",
                      borderRadius: 10,
                      background: "#FBF8EC",
                      border: "1px solid #3D5F39",
                      color: "#1B2E04",
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    <Upload size={15} />
                    {uploadingImg ? "Uploading..." : "Upload"}
                    <input type="file" accept="image/*" hidden onChange={handleImageFileChange} />
                  </label>
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                  Short Description *
                </label>
                <textarea
                  rows={2}
                  required
                  className="form-input"
                  value={prodForm.shortDesc}
                  onChange={(e) => setProdForm({ ...prodForm, shortDesc: e.target.value })}
                />
              </div>

              <div style={{ background: "#FBF8EC", padding: 14, borderRadius: 12, border: "1px solid #e5e1d4" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <strong style={{ fontSize: 13 }}>Pack Sizes &amp; Pricing</strong>
                  <button
                    type="button"
                    onClick={() =>
                      setProdForm((prev) => ({
                        ...prev,
                        variants: [...prev.variants, { label: "", price: "", mrp: "" }],
                      }))
                    }
                    style={{ fontSize: 12, fontWeight: 700, color: "#3D5F39" }}
                  >
                    + Add Pack
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {prodForm.variants.map((v, idx) => (
                    <div key={idx} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr auto", gap: 8, alignItems: "center" }}>
                      <input
                        type="text"
                        required
                        className="form-input"
                        placeholder="e.g. 30 Capsules"
                        value={v.label}
                        onChange={(e) => {
                          const next = [...prodForm.variants];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setProdForm({ ...prodForm, variants: next });
                        }}
                      />
                      <input
                        type="number"
                        required
                        className="form-input"
                        placeholder="Price ₹"
                        value={v.price}
                        onChange={(e) => {
                          const next = [...prodForm.variants];
                          next[idx] = { ...next[idx], price: e.target.value };
                          setProdForm({ ...prodForm, variants: next });
                        }}
                      />
                      <input
                        type="number"
                        required
                        className="form-input"
                        placeholder="MRP ₹"
                        value={v.mrp}
                        onChange={(e) => {
                          const next = [...prodForm.variants];
                          next[idx] = { ...next[idx], mrp: e.target.value };
                          setProdForm({ ...prodForm, variants: next });
                        }}
                      />
                      {prodForm.variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setProdForm((prev) => ({
                              ...prev,
                              variants: prev.variants.filter((_, i) => i !== idx),
                            }))
                          }
                          style={{ color: "#B91C1C" }}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                  Ingredients (comma-separated)
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Moringa Leaf Extract, Spinach Extract, Ginger Extract"
                  value={prodForm.ingredientsText}
                  onChange={(e) => setProdForm({ ...prodForm, ingredientsText: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                  Directions for Use (one step per line)
                </label>
                <textarea
                  rows={3}
                  className="form-input"
                  placeholder={"Step 1: Take 1–2 capsules daily with water.\nStep 2: Take preferably with meals."}
                  value={prodForm.usage}
                  onChange={(e) => setProdForm({ ...prodForm, usage: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                  Key Benefits (one per line)
                </label>
                <textarea
                  rows={3}
                  className="form-input"
                  value={prodForm.benefitsText}
                  onChange={(e) => setProdForm({ ...prodForm, benefitsText: e.target.value })}
                />
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={prodForm.isActive}
                  onChange={(e) => setProdForm({ ...prodForm, isActive: e.target.checked })}
                />
                Visible on storefront
              </label>

              <button type="submit" disabled={savingProd} className="btn-sage-pill" style={{ width: "100%" }}>
                {savingProd ? "Saving..." : editingId ? "Save Changes" : "Create Product"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT CATEGORY MODAL */}
      {catModalOpen && (
        <div className="modal-backdrop" onClick={() => setCatModalOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setCatModalOpen(false)}
              aria-label="Close"
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: "#f3efe8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X size={18} />
            </button>

            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 14 }}>
              {editingCatId ? "Edit Category" : "Add New Category"}
            </h2>

            <form onSubmit={handleSaveCategory} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. Ayurvedic Superfoods"
                  value={catForm.name}
                  onChange={(e) =>
                    setCatForm({
                      ...catForm,
                      name: e.target.value,
                      slug: editingCatId ? catForm.slug : slugify(e.target.value),
                    })
                  }
                />
              </div>

              <div className="form-row-2">
                <div>
                  <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="ayurvedic-superfoods"
                    value={catForm.slug}
                    onChange={(e) => setCatForm({ ...catForm, slug: slugify(e.target.value) })}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                    Sort Order
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    value={catForm.sortOrder}
                    onChange={(e) => setCatForm({ ...catForm, sortOrder: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                  Description (Optional)
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Short description..."
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                  Category Image (Optional)
                </label>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input
                    type="text"
                    className="form-input"
                    style={{ flex: 1 }}
                    placeholder="https://... or upload"
                    value={catForm.image}
                    onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
                  />
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "9px 12px",
                      borderRadius: 10,
                      background: "#FBF8EC",
                      border: "1px solid #3D5F39",
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    <Upload size={14} />
                    {uploadingCatImg ? "..." : "Upload"}
                    <input type="file" accept="image/*" hidden onChange={handleCatImageChange} />
                  </label>
                </div>
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={catForm.isActive}
                  onChange={(e) => setCatForm({ ...catForm, isActive: e.target.checked })}
                />
                Active on storefront
              </label>

              <button type="submit" disabled={savingCat} className="btn-sage-pill" style={{ width: "100%" }}>
                {savingCat ? "Saving..." : editingCatId ? "Save Category" : "Create Category"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ORDER DETAIL MODAL (with live status & payment updates) */}
      {selectedOrder && (
        <div className="modal-backdrop" onClick={() => setSelectedOrder(null)}>
          <div className="modal-card" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setSelectedOrder(null)}
              aria-label="Close"
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: "#f3efe8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X size={18} />
            </button>

            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>
              Order {selectedOrder.order_number}
            </h2>
            <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 16 }}>
              Placed on{" "}
              {selectedOrder.created_at
                ? new Date(selectedOrder.created_at).toLocaleString("en-IN")
                : "N/A"}
            </p>

            <div className="form-row-2" style={{ marginBottom: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                  Order Status
                </label>
                <select
                  className="form-input"
                  style={{
                    fontWeight: 700,
                    ...(STATUS_STYLE[selectedOrder.order_status] || STATUS_STYLE.pending),
                  }}
                  value={selectedOrder.order_status}
                  onChange={(e) => handleOrderStatusChange(selectedOrder.id, e.target.value)}
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                  Payment Status ({selectedOrder.payment_method})
                </label>
                <select
                  className="form-input"
                  style={{ fontWeight: 700 }}
                  value={selectedOrder.payment_status}
                  onChange={(e) => handlePaymentStatusChange(selectedOrder.id, e.target.value)}
                >
                  {PAYMENT_STATUSES.map((ps) => (
                    <option key={ps} value={ps}>
                      {ps}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ background: "#FBF8EC", padding: 14, borderRadius: 12, marginBottom: 16, fontSize: 13.5 }}>
              <strong>Customer:</strong> {selectedOrder.customer_name} ({selectedOrder.customer_phone})
              <br />
              {selectedOrder.customer_email && (
                <>
                  <strong>Email:</strong> {selectedOrder.customer_email}
                  <br />
                </>
              )}
              <strong>Address:</strong> {selectedOrder.shipping_address}, {selectedOrder.city},{" "}
              {selectedOrder.state} - {selectedOrder.pincode}
              {selectedOrder.notes && (
                <>
                  <br />
                  <strong>Notes:</strong> {selectedOrder.notes}
                </>
              )}
            </div>

            <div>
              <strong style={{ display: "block", marginBottom: 8, fontSize: 14 }}>Items Ordered:</strong>
              {(selectedOrder.items || []).map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "8px 0",
                    borderBottom: "1px solid #f3f0e9",
                    fontSize: 13.5,
                  }}
                >
                  <span>
                    {item.name} ({item.variantLabel}) &times; {item.qty}
                  </span>
                  <strong>₹{item.price * item.qty}</strong>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 10, fontSize: 15, fontWeight: 800 }}>
                <span>Total (incl. ₹{selectedOrder.shipping_fee || 0} shipping)</span>
                <span>₹{selectedOrder.total_amount}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
