import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  CheckCircle2,
  Send,
  PackageSearch,
  Loader2,
} from "lucide-react";
import { BRAND_INFO } from "../data/products";
import { useProducts } from "../context/ProductsContext";
import { createEnquiry, trackOrder } from "../services/storeApi";

const PROGRESS_STEPS = [
  { key: "pending", label: "Order Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "packed", label: "Packed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

const STATUS_BADGE = {
  pending: { bg: "#FEF3C7", color: "#92400E", label: "Pending Confirmation" },
  confirmed: { bg: "#DBEAFE", color: "#1E40AF", label: "Confirmed" },
  packed: { bg: "#EDE9FE", color: "#5B21B6", label: "Packed" },
  shipped: { bg: "#E0F2FE", color: "#0369A1", label: "Shipped" },
  delivered: { bg: "#DCFCE7", color: "#166534", label: "Delivered" },
  cancelled: { bg: "#FEE2E2", color: "#991B1B", label: "Cancelled" },
};

export default function ContactPage() {
  const { products } = useProducts();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    interest: "General Enquiry",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [trackOrderNum, setTrackOrderNum] = useState(searchParams.get("track") || "");
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackError, setTrackError] = useState("");

  const runTrackLookup = async (orderId) => {
    if (!orderId.trim()) return;
    setTrackError("");
    setTrackedOrder(null);
    setTrackingLoading(true);
    try {
      const found = await trackOrder(orderId);
      if (!found) {
        setTrackError("No order found with this Order ID. Please double-check and try again.");
      } else {
        setTrackedOrder(found);
      }
    } catch (err) {
      setTrackError(err?.message || "Unable to fetch order status right now.");
    } finally {
      setTrackingLoading(false);
    }
  };

  useEffect(() => {
    const qTrack = searchParams.get("track");
    if (qTrack) {
      setTrackOrderNum(qTrack);
      runTrackLookup(qTrack);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      await createEnquiry(form);
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(err?.message || "Could not submit enquiry. Please try WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackOrder = async (e) => {
    e.preventDefault();
    await runTrackLookup(trackOrderNum);
  };

  const handleSendWhatsApp = () => {
    const text = encodeURIComponent(
      `Hello Ayuvela Ayurveda!\nName: ${form.name || "Customer"}\nPhone: ${
        form.phone || "N/A"
      }\nTopic: ${form.interest}\nMessage: ${form.message || "I would like to know more."}`
    );
    window.open(`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${text}`, "_blank");
  };

  const activeStepIndex = trackedOrder
    ? PROGRESS_STEPS.findIndex((s) => s.key === trackedOrder.order_status)
    : -1;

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
            Contact Ayuvela Ayurveda
          </h1>
          <p style={{ color: "#4b5563", maxWidth: 580, margin: "6px auto 0", fontSize: 15 }}>
            Questions about our Ayurvedic products, bulk orders, or order status? Connect with us
            on WhatsApp, track your order below, or send us an enquiry.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container contact-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ background: "#F7F1E8", borderRadius: 16, padding: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 18 }}>
                Customer Support &amp; Details
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 10,
                      background: "#FFFFFF",
                      color: "#3D5F39",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Phone size={19} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>Phone &amp; WhatsApp</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", marginTop: 2 }}>
                      <a
                        href={`tel:${BRAND_INFO.phone.replace(/\s+/g, "")}`}
                        style={{ color: "#3D5F39", fontWeight: 700, fontSize: 15 }}
                      >
                        {BRAND_INFO.phone}
                      </a>
                      <a
                        href={`tel:${BRAND_INFO.secondaryPhone.replace(/\s+/g, "")}`}
                        style={{ color: "#3D5F39", fontWeight: 700, fontSize: 15 }}
                      >
                        {BRAND_INFO.secondaryPhone}
                      </a>
                    </div>
                    <div style={{ fontSize: 12.5, color: "#4b5563", marginTop: 2 }}>
                      Tap a number to call, or chat directly via WhatsApp links below
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 10,
                      background: "#FFFFFF",
                      color: "#3D5F39",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Mail size={19} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>Email Address</div>
                    <a
                      href={`mailto:${BRAND_INFO.email}`}
                      style={{ color: "#3D5F39", fontWeight: 600, fontSize: 14.5 }}
                    >
                      {BRAND_INFO.email}
                    </a>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 10,
                      background: "#FFFFFF",
                      color: "#3D5F39",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <MapPin size={19} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>Business Address</div>
                    <div style={{ fontSize: 14, color: "#4b5563" }}>{BRAND_INFO.address}</div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 10,
                      background: "#FFFFFF",
                      color: "#3D5F39",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Clock size={19} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>Opening &amp; Support Hours</div>
                    <div style={{ fontSize: 14, color: "#4b5563" }}>{BRAND_INFO.hours}</div>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 10 }}>
                <a
                  href={`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${encodeURIComponent(
                    "Hello Ayuvela Ayurveda! I need help with an order / product enquiry."
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-sage-pill"
                  style={{ width: "100%" }}
                >
                  <MessageCircle size={18} />
                  WhatsApp Chat ({BRAND_INFO.secondaryPhone})
                </a>
                <a
                  href={`https://wa.me/${BRAND_INFO.secondaryWhatsappNumber}?text=${encodeURIComponent(
                    "Hello Ayuvela Ayurveda! I need help with an order / product enquiry."
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-sage-outline-pill"
                  style={{ width: "100%" }}
                >
                  <MessageCircle size={18} />
                  WhatsApp Chat ({BRAND_INFO.phone})
                </a>
              </div>
            </div>

            {/* Live Track Order Section by Unique Order ID */}
            <div
              id="track-order"
              style={{
                background: "#FBF8EC",
                borderRadius: 16,
                padding: 22,
                border: "1px solid #E6D3C8",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <PackageSearch size={20} color="#1B2E04" />
                <h3 style={{ fontSize: 17, fontWeight: 800, color: "#1B2E04" }}>
                  Track Your Order
                </h3>
              </div>
              <p style={{ fontSize: 13.5, color: "#4b5563", marginBottom: 14 }}>
                Enter your unique Order ID (e.g. <strong>AYV-2026-123456</strong>) to check live
                order status.
              </p>

              <form onSubmit={handleTrackOrder} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <input
                  type="text"
                  required
                  className="form-input"
                  style={{ flex: "1 1 200px" }}
                  placeholder="Enter Order ID (AYV-2026-...)"
                  value={trackOrderNum}
                  onChange={(e) => setTrackOrderNum(e.target.value)}
                />
                <button type="submit" disabled={trackingLoading} className="btn-sage-pill">
                  {trackingLoading ? (
                    <>
                      <Loader2 size={16} /> Checking...
                    </>
                  ) : (
                    "Track Order"
                  )}
                </button>
              </form>

              {trackError && (
                <p style={{ marginTop: 10, fontSize: 13, color: "#b91c1c", fontWeight: 600 }}>
                  {trackError}
                </p>
              )}

              {trackedOrder && (
                <div
                  style={{
                    marginTop: 16,
                    background: "#FFFFFF",
                    border: "1px solid #d4cec4",
                    borderRadius: 12,
                    padding: 16,
                    fontSize: 13.5,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 8,
                      marginBottom: 12,
                    }}
                  >
                    <strong style={{ fontSize: 15, color: "#1B2E04" }}>
                      {trackedOrder.order_number}
                    </strong>
                    <span
                      style={{
                        background:
                          (STATUS_BADGE[trackedOrder.order_status] || STATUS_BADGE.pending).bg,
                        color:
                          (STATUS_BADGE[trackedOrder.order_status] || STATUS_BADGE.pending).color,
                        padding: "4px 12px",
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {(STATUS_BADGE[trackedOrder.order_status] || STATUS_BADGE.pending).label}
                    </span>
                  </div>

                  {/* Visual Order Progress Steps */}
                  {trackedOrder.order_status !== "cancelled" && (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(5, 1fr)",
                        gap: 6,
                        marginBottom: 14,
                        padding: "10px 6px",
                        background: "#F9FAFB",
                        borderRadius: 10,
                      }}
                    >
                      {PROGRESS_STEPS.map((st, idx) => {
                        const done = idx <= activeStepIndex;
                        return (
                          <div key={st.key} style={{ textAlign: "center" }}>
                            <div
                              style={{
                                width: 22,
                                height: 22,
                                borderRadius: "50%",
                                margin: "0 auto 4px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: 11,
                                fontWeight: 800,
                                background: done ? "#2f7d3a" : "#e5e7eb",
                                color: done ? "#ffffff" : "#6b7280",
                              }}
                            >
                              {done ? "✓" : idx + 1}
                            </div>
                            <div
                              style={{
                                fontSize: 10.5,
                                fontWeight: done ? 700 : 500,
                                color: done ? "#1B2E04" : "#6b7280",
                              }}
                            >
                              {st.label}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div style={{ color: "#4b5563", marginBottom: 4 }}>
                    Customer: <strong>{trackedOrder.customer_name}</strong>
                    {trackedOrder.city ? ` (${trackedOrder.city})` : ""}
                  </div>
                  <div style={{ color: "#4b5563", marginBottom: 6 }}>
                    Total: <strong>₹{trackedOrder.total_amount}</strong> ({trackedOrder.payment_method})
                  </div>
                  <div style={{ fontSize: 12.5, color: "#525252" }}>
                    Items:{" "}
                    {(trackedOrder.items || [])
                      .map((i) => `${i.name} (${i.variantLabel}) x${i.qty}`)
                      .join(", ")}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              background: "#FFFFFF",
              border: "1px solid #E6D3C8",
              borderRadius: 18,
              padding: 28,
              boxShadow: "0 4px 18px rgba(0, 0, 0, 0.05)",
            }}
          >
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Send Us an Enquiry</h2>
            <p style={{ fontSize: 14, color: "#4b5563", marginBottom: 20 }}>
              Fill out the form below and our team will get back to you promptly.
            </p>

            {submitted ? (
              <div
                style={{
                  background: "#FBF8EC",
                  borderRadius: 14,
                  padding: 28,
                  textAlign: "center",
                }}
              >
                <CheckCircle2 size={44} color="#3D5F39" style={{ margin: "0 auto 12px" }} />
                <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 8 }}>
                  Thank You, {form.name || "Friend"}!
                </h3>
                <p style={{ fontSize: 14, color: "#4b5563", marginBottom: 18 }}>
                  Your enquiry has been saved. For faster assistance, you can also send this
                  directly on WhatsApp.
                </p>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                  <button className="btn-sage-pill" onClick={handleSendWhatsApp}>
                    <MessageCircle size={17} /> Send on WhatsApp
                  </button>
                  <button
                    className="btn-sage-outline-pill"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({
                        name: "",
                        phone: "",
                        email: "",
                        interest: "General Enquiry",
                        message: "",
                      });
                    }}
                  >
                    Send Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {errorMsg && (
                  <div
                    style={{
                      background: "#fef2f2",
                      color: "#b91c1c",
                      borderRadius: 8,
                      padding: "8px 12px",
                      fontSize: 13,
                    }}
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="form-row-2">
                  <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      className="form-input"
                      placeholder="+91 98XXXXXXXX"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                    Product / Topic of Interest
                  </label>
                  <select
                    className="form-input"
                    value={form.interest}
                    onChange={(e) => setForm({ ...form, interest: e.target.value })}
                  >
                    <option value="General Enquiry">General Enquiry</option>
                    <option value="Order Tracking">Order Tracking</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    className="form-input"
                    placeholder="Tell us how we can help you..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>

                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 4 }}>
                  <button type="submit" disabled={submitting} className="btn-sage-pill" style={{ flex: 1 }}>
                    <Send size={16} /> {submitting ? "Sending..." : "Submit Enquiry"}
                  </button>
                  <button type="button" className="btn-sage-outline-pill" onClick={handleSendWhatsApp}>
                    <MessageCircle size={16} /> Send via WhatsApp
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
