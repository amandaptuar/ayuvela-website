import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, Menu, X, User, Home, Grid, PhoneCall, MessageCircle } from "lucide-react";
import { useCart } from "../context/CartContext";
import { BRAND_INFO } from "../data/products";

export default function Navbar() {
  const { totalCount, setIsCartOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="site-header" id="navbar">
        {/* 3-Column Navbar matching ref-image/image.png */}
        <nav className="navbar-grid">
          <div className="nav-left">
            <button
              type="button"
              className="nav-icon-btn mobile-menu-btn"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <div className="nav-text-links">
              <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                Home
              </NavLink>
              <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                Products
              </NavLink>
              <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                Contact
              </NavLink>
            </div>
          </div>

          <div className="brand-pill-wrap" role="navigation" aria-label="Brand">
            <Link to="/" className="brand-pill-active" aria-label="Ayuvela Ayurveda Home">
              <img src="/logo.png" alt="Ayuvela Ayurveda Logo" />
              <span style={{ fontWeight: 800, fontSize: 13.5, letterSpacing: 1.1, marginLeft: 8 }}>
                AYUVELA
              </span>
            </Link>
            <Link to="/products" className="brand-pill-sub">
              AYUVELA <sup style={{ fontSize: 9 }}>Herbs</sup>
            </Link>
          </div>

          <div className="nav-right">
            <button
              type="button"
              className="nav-icon-btn"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open Cart"
            >
              <ShoppingBag size={21} />
              <span className="cart-badge-black">{totalCount}</span>
            </button>

            <Link to="/contact" className="nav-icon-btn" aria-label="Contact Us" title="Contact Support">
              <User size={21} />
            </Link>
          </div>
        </nav>

        {/* Yellow Offer Strip directly under Navbar matching ref-image/image.png */}
        <div className="yellow-offer-bar">
          GET <strong>EXTRA DISCOUNT</strong> ON ONLINE PAYMENT*
        </div>

        {mobileOpen && (
          <div
            style={{
              borderTop: "1px solid #ece7df",
              background: "#FFFFFF",
              padding: "14px 24px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className="nav-link">
              Home
            </NavLink>
            <NavLink to="/products" onClick={() => setMobileOpen(false)} className="nav-link">
              Products
            </NavLink>
            <NavLink to="/contact" onClick={() => setMobileOpen(false)} className="nav-link">
              Contact Us
            </NavLink>
          </div>
        )}
      </header>

      {/* Mobile Floating Pill Nav */}
      <div className="mobile-bottom-pill">
        <NavLink
          to="/"
          end
          style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: 11, fontWeight: 800, color: "#2D4820" }}
        >
          <Home size={18} />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/products"
          style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: 11, fontWeight: 800, color: "#2D4820" }}
        >
          <Grid size={18} />
          <span>Products</span>
        </NavLink>
        <NavLink
          to="/contact"
          style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: 11, fontWeight: 800, color: "#2D4820" }}
        >
          <PhoneCall size={18} />
          <span>Contact</span>
        </NavLink>
        <a
          href={`https://wa.me/${BRAND_INFO.whatsappNumber}`}
          target="_blank"
          rel="noreferrer"
          style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: 11, fontWeight: 800, color: "#2D4820" }}
        >
          <MessageCircle size={18} />
          <span>WhatsApp</span>
        </a>
      </div>
    </>
  );
}
