import React, { useState } from "react";
import CartItem from "./CartItem";

const COUPONS = {
  SAVE10: 0.1,
  WELCOME20: 0.2,
};

function Cart({
  items,
  summary,
  loading,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onBrowseProducts,
  onOpenCheckout,
}) {
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");

  if (loading) {
    return (
      <div className="modal-loading">
        <div className="spinner" />
        <p>Loading your cart...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon float-icon">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Explore our colorful collection and add something nice!</p>
        <button
          type="button"
          className="btn btn-gradient"
          onClick={onBrowseProducts}
        >
          Browse Products
        </button>
      </div>
    );
  }

  const threshold = summary.freeShippingThreshold || 50;
  const subtotal = Number(summary.subtotal) || 0;
  const remaining = Math.max(0, threshold - subtotal);
  const progressPct = Math.min(100, (subtotal / threshold) * 100);
  const shipping = Number(summary.shipping ?? 0);
  const tax = Number(summary.tax ?? 0);

  const discountRate = appliedCoupon ? COUPONS[appliedCoupon] || 0 : 0;
  const discountAmount = Number((subtotal * discountRate).toFixed(2));
  const payableTotal = Number(
    Math.max(0, subtotal - discountAmount + tax + shipping).toFixed(2)
  );

  const handleCouponSubmit = (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (!COUPONS[code]) {
      setCouponError("Invalid code. Try SAVE10 or WELCOME20");
      return;
    }
    setCouponError("");
    onApplyCoupon(code);
    setCouponInput("");
  };

  return (
    <section className="cart-section">
      <div className="section-header">
        <h2>Shopping Cart ({summary.totalItems})</h2>
        <button
          type="button"
          className="btn btn-danger-outline"
          onClick={onClearCart}
        >
          Clear Cart
        </button>
      </div>

      {/* Free Delivery Progress Bar */}
      <div className="shipping-banner">
        <p>
          {remaining === 0 ? (
            <>🎉 <strong>Awesome!</strong> You unlocked <strong>FREE Delivery</strong>!</>
          ) : (
            <>
              🚚 Add <strong>${remaining.toFixed(2)}</strong> more to unlock{" "}
              <strong>FREE Delivery</strong>
            </>
          )}
        </p>
        <div className="progress-track">
          <div
            className={`progress-fill ${remaining === 0 ? "complete" : ""}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="cart-layout">
        <div className="cart-items-list">
          {items.map((item, index) => (
            <CartItem
              key={item.id}
              item={item}
              index={index}
              onUpdateQuantity={onUpdateQuantity}
              onRemoveItem={onRemoveItem}
            />
          ))}
        </div>

        <aside className="cart-summary">
          <div className="summary-header">
            <h3>Order Summary</h3>
            <span>🧾</span>
          </div>

          {/* Coupon Box */}
          {appliedCoupon ? (
            <div className="coupon-applied">
              <span>
                🏷️ <strong>{appliedCoupon}</strong> ({COUPONS[appliedCoupon] * 100}% off)
              </span>
              <button type="button" onClick={onRemoveCoupon}>
                Remove
              </button>
            </div>
          ) : (
            <form className="coupon-form" onSubmit={handleCouponSubmit}>
              <input
                type="text"
                placeholder="Coupon (SAVE10 / WELCOME20)"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value);
                  setCouponError("");
                }}
              />
              <button type="submit" className="btn btn-soft">
                Apply
              </button>
            </form>
          )}
          {couponError && <p className="coupon-error">{couponError}</p>}

          <div className="summary-row">
            <span>Unique Products</span>
            <strong>{summary.uniqueItems}</strong>
          </div>

          <div className="summary-row">
            <span>Total Items</span>
            <strong>{summary.totalItems}</strong>
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>${subtotal.toFixed(2)}</strong>
          </div>

          {discountAmount > 0 && (
            <div className="summary-row discount-row">
              <span>Coupon Discount</span>
              <strong>-${discountAmount.toFixed(2)}</strong>
            </div>
          )}

          <div className="summary-row">
            <span>Delivery</span>
            <strong className={shipping === 0 ? "free-text" : ""}>
              {shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}
            </strong>
          </div>

          <div className="summary-row">
            <span>Tax (10%)</span>
            <strong>${tax.toFixed(2)}</strong>
          </div>

          <hr />

          <div className="summary-row summary-total">
            <span>Grand Total</span>
            <span>${payableTotal.toFixed(2)}</span>
          </div>

          <button
            type="button"
            className="btn btn-gradient full-width"
            onClick={() => onOpenCheckout(payableTotal)}
          >
            Proceed to Checkout →
          </button>

          <button
            type="button"
            className="btn btn-soft full-width"
            onClick={onBrowseProducts}
          >
            Continue Shopping
          </button>
        </aside>
      </div>
    </section>
  );
}

export default Cart;
