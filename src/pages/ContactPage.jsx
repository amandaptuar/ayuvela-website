import React, { useState } from "react";
import { Phone, Mail, MapPin, Clock, MessageCircle, CheckCircle2, Send } from "lucide-react";
import { BRAND_INFO, PRODUCTS } from "../data/products";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    interest: "General Enquiry",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleSendWhatsApp = () => {
    const text = encodeURIComponent(
      `Hello Ayuvela Ayurveda!\nName: ${form.name || "Customer"}\nPhone: ${
        form.phone || "N/A"
      }\nTopic: ${form.interest}\nMessage: ${form.message || "I would like to know more."}`
    );
    window.open(`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${text}`, "_blank");
  };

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
            Questions about our Ayurvedic superfoods, oral care, or order tracking? Connect with
            us on WhatsApp, phone, or submit an enquiry below.
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container contact-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                background: "#F7F1E8",
                borderRadius: 16,
                padding: 24,
              }}
            >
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
                    <a
                      href={`tel:${BRAND_INFO.phone.replace(/\s+/g, "")}`}
                      style={{ color: "#3D5F39", fontWeight: 700, fontSize: 15 }}
                    >
                      {BRAND_INFO.phone}
                    </a>
                    <div style={{ fontSize: 12.5, color: "#4b5563" }}>
                      Tap to call or message on WhatsApp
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
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>Service &amp; Business Area</div>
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

              <div style={{ marginTop: 22 }}>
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
                  Chat Directly on WhatsApp
                </a>
              </div>
            </div>

            <div
              style={{
                background: "#FBF8EC",
                borderRadius: 16,
                padding: 20,
                border: "1px solid #E6D3C8",
              }}
            >
              <h3 style={{ fontSize: 16, fontWeight: 800, color: "#1B2E04", marginBottom: 6 }}>
                Track Your Order &amp; Shipping Info
              </h3>
              <p style={{ fontSize: 13.5, color: "#4b5563" }}>
                Orders across Delhi NCR, Uttar Pradesh, and India are dispatched within 24–48 hours.
                Message us your Order ID on WhatsApp ({BRAND_INFO.phone}) for live tracking.
              </p>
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
                  Your enquiry has been received. For faster assistance, you can also send this
                  directly on WhatsApp.
                </p>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                  <button className="btn-sage-pill" onClick={handleSendWhatsApp}>
                    <MessageCircle size={17} /> Send on WhatsApp
                  </button>
                  <button className="btn-sage-outline-pill" onClick={() => setSubmitted(false)}>
                    Send Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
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
                    {PRODUCTS.map((p) => (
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
                  <button type="submit" className="btn-sage-pill" style={{ flex: 1 }}>
                    <Send size={16} /> Submit Enquiry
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
