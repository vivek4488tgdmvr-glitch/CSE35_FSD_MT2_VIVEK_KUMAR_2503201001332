import React, { useState } from "react";

function CheckoutModal({ totalAmount, itemCount, onClose, onConfirmOrder }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("card");
  const [orderId, setOrderId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !address.trim()) return;

    setSubmitting(true);
    const generatedId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    await onConfirmOrder(generatedId);
    setOrderId(generatedId);
    setSubmitting(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box checkout-box" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close checkout"
        >
          ×
        </button>

        {orderId ? (
          <div className="order-success">
            <div className="success-circle">✓</div>
            <h2>Order Placed Successfully!</h2>
            <p className="order-id-pill">Order ID: {orderId}</p>
            <p>
              Thanks, <strong>{name}</strong>! Your {itemCount} item(s) totaling{" "}
              <strong>${totalAmount.toFixed(2)}</strong> are on the way.
            </p>
            <button
              type="button"
              className="btn btn-gradient full-width"
              onClick={onClose}
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <form className="checkout-form" onSubmit={handleSubmit}>
            <h2>Express Checkout</h2>
            <p className="checkout-sub">
              {itemCount} item(s) • Total payable:{" "}
              <strong>${totalAmount.toFixed(2)}</strong>
            </p>

            <label>
              Full Name
              <input
                type="text"
                placeholder="e.g. Aarav Patel"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>

            <label>
              Email Address
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label>
              Delivery Address
              <textarea
                rows="2"
                placeholder="Street, City, Pincode"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </label>

            <div className="payment-options">
              <span>Payment Method</span>
              <div className="payment-grid">
                {[
                  { id: "card", label: "💳 Card" },
                  { id: "upi", label: "📱 UPI" },
                  { id: "cod", label: "💵 Cash on Delivery" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`pay-chip ${payment === opt.id ? "active" : ""}`}
                    onClick={() => setPayment(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-gradient full-width"
              disabled={submitting}
            >
              {submitting ? "Placing Order..." : `Pay $${totalAmount.toFixed(2)} & Place Order`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default CheckoutModal;
