import React from "react";

function Navbar({ activeView, onChangeView, cartCount, wishlistCount }) {
  return (
    <header className="navbar">
      <div className="container nav-content">
        <button
          className="brand"
          onClick={() => onChangeView("products")}
          type="button"
        >
          <span className="brand-icon" aria-hidden="true">
            🛍️
          </span>
          <span className="brand-text">ShopEasy</span>
        </button>

        <nav className="nav-links">
          <button
            type="button"
            className={`nav-btn ${activeView === "products" ? "active" : ""}`}
            onClick={() => onChangeView("products")}
          >
            Products
          </button>

          <button
            type="button"
            className={`nav-btn ${activeView === "dashboard" ? "active" : ""}`}
            onClick={() => onChangeView("dashboard")}
          >
            Dashboard
          </button>

          <button
            type="button"
            className={`nav-btn ${activeView === "wishlist" ? "active" : ""}`}
            onClick={() => onChangeView("wishlist")}
          >
            <span>Wishlist</span>
            {wishlistCount > 0 && (
              <span key={wishlistCount} className="wish-badge">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            className={`nav-btn cart-btn ${activeView === "cart" ? "active" : ""}`}
            onClick={() => onChangeView("cart")}
          >
            <span>Cart</span>
            <span key={cartCount} className="cart-badge">
              {cartCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
