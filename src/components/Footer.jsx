import React, { useState } from "react";
import { Link } from "react-router-dom";
import { X, MessageCircle, Phone } from "lucide-react";
import { BRAND_INFO } from "../data/products";
import { useProducts } from "../context/ProductsContext";

const POLICY_CONTENT = {
  terms: {
    title: "Terms & Conditions",
    body: [
      "Welcome to Ayuvela Ayurveda. By accessing or purchasing from our website (ayuvelaayurveda.com), you agree to abide by these Terms & Conditions.",
      "Orders & Payments: All product prices are listed in INR. Orders may be placed online or via our official WhatsApp (+91 8630802632).",
      "Shipping & Delivery: We ship across Delhi NCR, Uttar Pradesh, and all across India. Orders are typically dispatched within 24–48 business hours.",
      "Cancellations, Returns & Refunds: Orders can be cancelled before dispatch. Unopened, undamaged products in original packaging are eligible for return/replacement within 7 days of delivery.",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    body: [
      "Ayuvela Ayurveda respects your privacy and is committed to protecting your personal information.",
      "Information We Collect: We collect only essential details such as your name, phone number, email address, and shipping address when you place an order or submit an enquiry.",
      "Data Usage & Protection: Your data is used strictly to fulfill orders and provide customer support. We never sell or rent customer data to third parties.",
    ],
  },
  shipping: {
    title: "Shipping Policy",
    body: [
      "Pan-India Delivery: We deliver across Delhi NCR, Uttar Pradesh, and major pin codes across India.",
      "Free Shipping: Enjoy free delivery on all orders above ₹499. Orders below ₹499 carry a nominal ₹49 shipping fee.",
      "Support: For any order or return query, reach us 24/7 on WhatsApp at +91 8630802632.",
    ],
  },
};

export default function Footer() {
  const { categories } = useProducts();
  const [activePolicy, setActivePolicy] = useState(null);

  return (
    <>
      {/* Disclaimer matching ref-image/image copy 4.png */}
      <div style={{ background: "#FFFFFF", padding: "28px 20px" }}>
        <p
          style={{
            maxWidth: 980,
            margin: "0 auto",
            textAlign: "center",
            fontSize: 12,
            color: "#737373",
            lineHeight: 1.65,
          }}
        >
          The products offered on this website are not intended to diagnose, treat, cure, or prevent
          any disease. Results shared reflect individual experiences and may vary. Consult your
          physician before using our products, especially if you have health conditions or allergies,
          and review the ingredient list carefully. Always consult your healthcare provider before
          making changes to your diet or lifestyle.
        </p>
      </div>

      {/* Botanical Sage Banner above Footer matching ref-image/image copy 4.png */}
      <div className="botanical-banner">
        <svg
          viewBox="0 0 180 180"
          style={{ position: "absolute", left: -10, bottom: -10, width: 170, height: 170 }}
          fill="none"
        >
          <path d="M20 175 C40 120, 45 80, 35 45" stroke="#1E3024" strokeWidth="3.5" />
          <path d="M35 130 C65 110, 90 105, 115 95" stroke="#1E3024" strokeWidth="3" />
          <ellipse cx="95" cy="95" rx="18" ry="8" transform="rotate(-25 95 95)" fill="#2F4C39" />
          <ellipse cx="62" cy="140" rx="16" ry="7" transform="rotate(-35 62 140)" fill="#2F4C39" />
          <circle cx="38" cy="40" r="22" fill="#F6B253" />
          <circle cx="38" cy="40" r="8" fill="#E86A4A" />
          <circle cx="118" cy="94" r="18" fill="#EF6C57" />
          <circle cx="118" cy="94" r="7" fill="#1E3024" />
        </svg>

        <div className="botanical-wordmark">AYUVELA</div>

        <svg
          viewBox="0 0 180 180"
          style={{ position: "absolute", right: -10, bottom: -10, width: 175, height: 175 }}
          fill="none"
        >
          <path d="M150 175 C135 120, 125 85, 138 50" stroke="#1E3024" strokeWidth="3.5" />
          <path d="M135 135 C105 115, 85 105, 65 95" stroke="#1E3024" strokeWidth="3" />
          <ellipse cx="82" cy="96" rx="18" ry="8" transform="rotate(25 82 96)" fill="#2F4C39" />
          <circle cx="136" cy="52" r="24" fill="#F29479" />
          <circle cx="136" cy="52" r="8" fill="#1E3024" />
          <circle cx="64" cy="94" r="18" fill="#EF6C57" />
          <circle cx="64" cy="94" r="7" fill="#1E3024" />
        </svg>
      </div>

      {/* Cream Footer matching ref-image/image copy 4.png */}
      <footer className="ayuvya-footer">
        <div className="container footer-main-5">
          <div>
            <div className="footer-brand-head">
              <img
                src="/logo.png"
                alt="Ayuvela Ayurveda Logo"
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  objectFit: "contain",
                  background: "#FFFFFF",
                  padding: 3,
                  border: "1px solid #d4cec4",
                }}
              />
              <h3 className="footer-col-title" style={{ marginBottom: 0 }}>
                Follow Us
              </h3>
            </div>
            <div className="footer-social-row">
              <a
                href="#facebook"
                onClick={(e) => e.preventDefault()}
                className="social-circle"
                aria-label="Facebook"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                className="social-circle"
                aria-label="Instagram"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
              </a>
              <a
                href="#youtube"
                onClick={(e) => e.preventDefault()}
                className="social-circle"
                aria-label="YouTube"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23 7s-.2-1.6-.9-2.3c-.9-.9-1.9-.9-2.3-1C16.6 3.5 12 3.5 12 3.5s-4.6 0-7.8.2c-.5.1-1.4.1-2.3 1C1.2 5.4 1 7 1 7S.8 8.8.8 10.6v1.7c0 1.8.2 3.6.2 3.6s.2 1.6.9 2.3c.9.9 2 .9 2.5 1 1.8.2 7.6.2 7.6.2s4.6 0 7.8-.2c.5-.1 1.4-.1 2.3-1 .7-.7.9-2.3.9-2.3s.2-1.8.2-3.6v-1.7C23.2 8.8 23 7 23 7zM9.7 14.5V8.3l6.1 3.1-6.1 3.1z" />
                </svg>
              </a>
              <a
                href={`https://wa.me/${BRAND_INFO.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="social-circle"
                aria-label="WhatsApp"
              >
                <MessageCircle size={14} />
              </a>
            </div>
            <p style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
              © AYUVELA AYURVEDA
            </p>
            <p style={{ fontSize: 12, color: "#4b5563", lineHeight: 1.55, marginBottom: 10 }}>
              {BRAND_INFO.address}
              <br />
              Email:{" "}
              <a href={`mailto:${BRAND_INFO.email}`} style={{ fontWeight: 600, color: "#1B2E04" }}>
                {BRAND_INFO.email}
              </a>
              <br />
              Phone / WhatsApp:{" "}
              <a
                href={`https://wa.me/${BRAND_INFO.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                style={{ fontWeight: 700, color: "#1B2E04" }}
              >
                {BRAND_INFO.phone}
              </a>
              {", "}
              <a
                href={`https://wa.me/${BRAND_INFO.secondaryWhatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                style={{ fontWeight: 700, color: "#1B2E04" }}
              >
                {BRAND_INFO.secondaryPhone}
              </a>
            </p>
            <div className="footer-badges-row">
              {["UPI", "GPay", "Paytm", "PhonePe", "Cards"].map((badge) => (
                <span
                  key={badge}
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid #d4cec4",
                    borderRadius: 4,
                    padding: "2px 6px",
                    color: "#1B2E04",
                  }}
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="footer-col-title">Categories</h3>
            <ul className="footer-list">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link to={cat.id === "all" ? "/products" : `/products?category=${encodeURIComponent(cat.id)}`}>
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Customer Services</h3>
            <ul className="footer-list">
              <li>
                <Link to="/contact">Contact Us</Link>
              </li>
              <li>
                <Link to="/contact#track-order">Track Order</Link>
              </li>
              <li>
                <a
                  href={`https://wa.me/${BRAND_INFO.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp ({BRAND_INFO.phone})
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${BRAND_INFO.secondaryWhatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp ({BRAND_INFO.secondaryPhone})
                </a>
              </li>
              <li>
                <a href={`tel:${BRAND_INFO.phone.replace(/\s+/g, "")}`}>Call {BRAND_INFO.phone}</a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Terms &amp; Condition</h3>
            <ul className="footer-list">
              <li>
                <button type="button" onClick={() => setActivePolicy("terms")}>
                  Terms &amp; Condition
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActivePolicy("shipping")}>
                  Shipping Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActivePolicy("privacy")}>
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">About</h3>
            <ul className="footer-list">
              <li>
                <Link to="/#about-ayuvela">About Ayuvela</Link>
              </li>
              <li>
                <Link to="/#videos">Videos</Link>
              </li>
              <li>
                <Link to="/#customer-reviews">Customer Reviews</Link>
              </li>
              <li>
                <Link to="/products">Our Formulations</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom-bar">
          © {new Date().getFullYear()} AYUVELA AYURVEDA All Rights Reserved.
        </div>
      </footer>

      {/* Bottom-right Expert/WhatsApp Chat Bubble matching ref-image */}
      <a
        href={`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${encodeURIComponent(
          "Hello Ayuvela Ayurveda! I have a question about your products."
        )}`}
        target="_blank"
        rel="noreferrer"
        className="floating-wa-avatar"
        aria-label="Chat on WhatsApp"
        title={`Chat on WhatsApp (${BRAND_INFO.phone})`}
      >
        <Phone size={22} />
        <span className="online-dot" />
      </a>

      {activePolicy && (
        <div className="modal-backdrop" onClick={() => setActivePolicy(null)}>
          <div className="modal-card" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setActivePolicy(null)}
              aria-label="Close policy"
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: "#FBF8EC",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X size={18} />
            </button>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 14, color: "#1B2E04" }}>
              {POLICY_CONTENT[activePolicy].title}
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: 14.5, color: "#4b5563" }}>
              {POLICY_CONTENT[activePolicy].body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
