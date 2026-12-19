import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  MessageCircle,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  Copy,
  Check,
  PackageSearch,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { BRAND_INFO } from "../data/products";
import { createOrder } from "../services/storeApi";

export default function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, updateQty, removeItem, clearCart, subtotal } =
    useCart();
  const [step, setStep] = useState("cart"); // 'cart' | 'checkout'
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    shippingAddress: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "COD",
    notes: "",
  });

  const freeShippingThreshold = 499;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const shippingFee = subtotal === 0 ? 0 : remaining === 0 ? 0 : 49;
  const grandTotal = subtotal + shippingFee;

  const resetAndClose = () => {
    setStep("cart");
    setErrorMsg("");
    setIsCartOpen(false);
  };

  const closeSuccessDialog = () => {
    setConfirmedOrder(null);
    setCopied(false);
  };

  const handleCopyOrderId = async () => {
    if (!confirmedOrder?.order_number) return;
    try {
      await navigator.clipboard.writeText(confirmedOrder.order_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleWhatsAppCheckout = () => {
    const lines = items.map(
      (i, idx) => `${idx + 1}. ${i.name} (${i.variantLabel}) x ${i.qty} = ₹${i.price * i.qty}`
    );
    const message = encodeURIComponent(
      `Hello Ayuvela Ayurveda! I'd like to place an order:\n\n${lines.join(
        "\n"
      )}\n\nSubtotal: ₹${subtotal}\nShipping: ${
        shippingFee === 0 ? "FREE" : `₹${shippingFee}`
      }\nTotal: ₹${grandTotal}\nPlease confirm my order.`
    );
    window.open(`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${message}`, "_blank");
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const order = await createOrder({
        ...form,
        items: items.map((i) => ({
          id: i.id,
          name: i.name,
          variantLabel: i.variantLabel,
          price: i.price,
          qty: i.qty,
          image: i.image,
        })),
        subtotal,
        shippingFee,
        totalAmount: grandTotal,
      });
      setConfirmedOrder(order);
      clearCart();
      setStep("cart");
      setIsCartOpen(false);
    } catch (err) {
      setErrorMsg(err?.message || "Could not place order. Please try again or order via WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const sendOrderOnWhatsApp = () => {
    if (!confirmedOrder) return;
    const lines = (confirmedOrder.items || []).map(
      (i, idx) => `${idx + 1}. ${i.name} (${i.variantLabel}) x ${i.qty} = ₹${i.price * i.qty}`
    );
    const msg = encodeURIComponent(
      `Hello Ayuvela Ayurveda! My Order ID is *${confirmedOrder.order_number}*.\n\nName: ${
        confirmedOrder.customer_name
      }\nPhone: ${confirmedOrder.customer_phone}\nAddress: ${
        confirmedOrder.shipping_address
      }, ${confirmedOrder.city} - ${confirmedOrder.pincode}\nPayment: ${
        confirmedOrder.payment_method
      }\n\nItems:\n${lines.join("\n")}\n\nTotal: ₹${confirmedOrder.total_amount}`
    );
    window.open(`https://wa.me/${BRAND_INFO.whatsappNumber}?text=${msg}`, "_blank");
  };

  return (
    <>
      {/* Order Successful + Unique Order ID Dialogue Box */}
      {confirmedOrder && (
        <div className="modal-backdrop" onClick={closeSuccessDialog}>
          <div
            className="modal-card"
            style={{ maxWidth: 460, textAlign: "center", padding: "30px 26px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeSuccessDialog}
              aria-label="Close order confirmation"
              style={{
                position: "absolute",
                top: 14,
                right: 14,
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

            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: "#DCFCE7",
                color: "#166534",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 14px",
              }}
            >
              <ShieldCheck size={34} />
            </div>

            <h2 style={{ fontSize: 23, fontWeight: 900, color: "#1B2E04", marginBottom: 6 }}>
              Order Successful!
            </h2>
            <p style={{ fontSize: 13.5, color: "#525252", marginBottom: 18 }}>
              Thank you, <strong>{confirmedOrder.customer_name}</strong>! Save your unique Order ID
              below to track your order status anytime.
            </p>

            {/* Unique Order ID Highlight Box */}
            <div
              style={{
                background: "#FBF8EC",
                border: "2px dashed #3D5F39",
                borderRadius: 12,
                padding: "14px 16px",
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: 0.8,
                  color: "#525252",
                  marginBottom: 4,
                }}
              >
                Your Unique Order ID
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{
                    fontSize: 21,
                    fontWeight: 900,
                    color: "#1B2E04",
                    letterSpacing: 0.5,
                  }}
                >
                  {confirmedOrder.order_number}
                </span>
                <button
                  type="button"
                  onClick={handleCopyOrderId}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    background: "#FFFFFF",
                    border: "1px solid #3D5F39",
                    color: "#1B2E04",
                    borderRadius: 999,
                    padding: "4px 10px",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {copied ? <Check size={13} color="#166534" /> : <Copy size={13} />}
                  {copied ? "Copied" : "Copy ID"}
                </button>
              </div>
            </div>

            <div
              style={{
                background: "#F9FAFB",
                border: "1px solid #e5e7eb",
                borderRadius: 12,
                padding: 14,
                marginBottom: 18,
                textAlign: "left",
                fontSize: 13.5,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ color: "#525252" }}>Payment Method</span>
                <strong>{confirmedOrder.payment_method}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ color: "#525252" }}>Order Status</span>
                <strong style={{ color: "#92400E" }}>Pending</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#525252" }}>Total Payable</span>
                <strong style={{ color: "#2f7d3a", fontSize: 15 }}>
                  ₹{confirmedOrder.total_amount}
                </strong>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <Link
                to={`/contact?track=${encodeURIComponent(confirmedOrder.order_number)}#track-order`}
                onClick={closeSuccessDialog}
                className="btn-primary"
                style={{ width: "100%" }}
              >
                <PackageSearch size={17} /> Track Your Order
              </Link>
              <button type="button" className="btn-outline" onClick={sendOrderOnWhatsApp}>
                <MessageCircle size={17} /> Send Confirmation on WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {isCartOpen && (
        <div className="overlay-backdrop" onClick={resetAndClose}>
          <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                padding: "16px 20px",
                borderBottom: "1px solid #e5e1d4",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 17 }}>
                {step === "checkout" && (
                  <button
                    type="button"
                    onClick={() => setStep("cart")}
                    aria-label="Back to cart"
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      background: "#f3efe8",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ArrowLeft size={16} />
                  </button>
                )}
                <ShoppingBag size={20} color="#3D5F39" />
                <span>{step === "checkout" ? "Shipping & Checkout" : "Your Wellness Cart"}</span>
              </div>
              <button
                onClick={resetAndClose}
                aria-label="Close Cart"
                style={{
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
            </div>

            <div
              style={{
                background: "#eef4e4",
                color: "#1B2E04",
                padding: "9px 20px",
                fontSize: 12.5,
                fontWeight: 700,
                textAlign: "center",
              }}
            >
              {remaining === 0 && subtotal > 0
                ? "🎉 You unlocked FREE Pan-India Shipping!"
                : `Add ₹${remaining} more for FREE Pan-India Shipping`}
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
              {step === "checkout" ? (
                <form
                  id="checkout-form"
                  onSubmit={handlePlaceOrder}
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  {errorMsg && (
                    <div
                      style={{
                        background: "#fef2f2",
                        color: "#b91c1c",
                        border: "1px solid #fecaca",
                        borderRadius: 8,
                        padding: "8px 12px",
                        fontSize: 13,
                      }}
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      placeholder="Enter your full name"
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    />
                  </div>

                  <div className="form-row-2">
                    <div>
                      <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        className="form-input"
                        placeholder="+91 98XXXXXXXX"
                        value={form.customerPhone}
                        onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        className="form-input"
                        placeholder="you@example.com"
                        value={form.customerEmail}
                        onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                      Complete Delivery Address *
                    </label>
                    <textarea
                      rows={2}
                      required
                      className="form-input"
                      placeholder="House / Flat No., Street, Landmark"
                      value={form.shippingAddress}
                      onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                    />
                  </div>

                  <div className="form-row-2">
                    <div>
                      <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        className="form-input"
                        placeholder="e.g. New Delhi"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                        Pincode *
                      </label>
                      <input
                        type="text"
                        required
                        className="form-input"
                        placeholder="e.g. 110016"
                        value={form.pincode}
                        onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div>
                      <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                        State
                      </label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Delhi / UP"
                        value={form.state}
                        onChange={(e) => setForm({ ...form, state: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                        Payment Method *
                      </label>
                      <select
                        className="form-input"
                        value={form.paymentMethod}
                        onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                      >
                        <option value="COD">Cash on Delivery (COD)</option>
                        <option value="UPI / Online">UPI / Online Payment</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                      Order Notes (Optional)
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Any delivery instructions..."
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    />
                  </div>
                </form>
              ) : items.length === 0 ? (
                <div style={{ textAlign: "center", padding: "56px 16px", color: "#525252" }}>
                  <ShoppingBag size={44} style={{ margin: "0 auto 12px", opacity: 0.45 }} />
                  <p style={{ fontWeight: 700, marginBottom: 6 }}>Your cart is empty</p>
                  <p style={{ fontSize: 13.5 }}>
                    Explore our pure Ayurvedic products and add items to your cart.
                  </p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {items.map((item) => (
                    <div
                      key={item.key}
                      style={{
                        display: "flex",
                        gap: 12,
                        padding: 12,
                        border: "1px solid #e5e1d4",
                        borderRadius: 12,
                        background: "#FFFFFF",
                      }}
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{ width: 70, height: 70, borderRadius: 8, objectFit: "cover" }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 70,
                            height: 70,
                            borderRadius: 8,
                            background: "#FBF8EC",
                            border: "1px solid #e5e1d4",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#3D5F39",
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          Herbal
                        </div>
                      )}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</div>
                        <div style={{ fontSize: 12, color: "#525252", marginBottom: 8 }}>
                          Pack: {item.variantLabel}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <button
                              onClick={() => updateQty(item.key, -1)}
                              style={{
                                width: 26,
                                height: 26,
                                borderRadius: 6,
                                background: "#f3efe8",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <Minus size={13} />
                            </button>
                            <span style={{ fontWeight: 700, fontSize: 13.5 }}>{item.qty}</span>
                            <button
                              onClick={() => updateQty(item.key, 1)}
                              style={{
                                width: 26,
                                height: 26,
                                borderRadius: 6,
                                background: "#f3efe8",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <strong style={{ fontSize: 14.5 }}>₹{item.price * item.qty}</strong>
                            <button
                              onClick={() => removeItem(item.key)}
                              aria-label="Remove item"
                              style={{ color: "#c93b3b" }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div style={{ padding: 20, borderTop: "1px solid #e5e1d4", background: "#FBF8EC" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 14 }}>
                  <span>Subtotal</span>
                  <strong>₹{subtotal}</strong>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 6,
                    fontSize: 13.5,
                    color: "#525252",
                  }}
                >
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? "FREE" : `₹${shippingFee}`}</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 14,
                    paddingTop: 8,
                    borderTop: "1px solid #e5e1d4",
                    fontSize: 16,
                    fontWeight: 800,
                  }}
                >
                  <span>Total</span>
                  <span>₹{grandTotal}</span>
                </div>

                {step === "cart" ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ width: "100%" }}
                      onClick={() => setStep("checkout")}
                    >
                      Proceed to Online Checkout
                    </button>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ width: "100%" }}
                      onClick={handleWhatsAppCheckout}
                    >
                      <MessageCircle size={18} />
                      Order via WhatsApp ({BRAND_INFO.phone})
                    </button>
                  </div>
                ) : (
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={submitting}
                    className="btn-primary"
                    style={{ width: "100%", opacity: submitting ? 0.7 : 1 }}
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={17} /> Placing Order...
                      </>
                    ) : (
                      `Confirm Order (₹${grandTotal})`
                    )}
                  </button>
                )}
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
