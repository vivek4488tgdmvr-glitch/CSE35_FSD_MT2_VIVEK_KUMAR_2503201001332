import React from "react";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-perks">
        <div className="perk-card">
          <span className="perk-icon">🚚</span>
          <div>
            <strong>Free Delivery</strong>
            <p>On orders over $50</p>
          </div>
        </div>
        <div className="perk-card">
          <span className="perk-icon">🔒</span>
          <div>
            <strong>Secure Checkout</strong>
            <p>Protected orders &amp; privacy</p>
          </div>
        </div>
        <div className="perk-card">
          <span className="perk-icon">↩️</span>
          <div>
            <strong>Easy Returns</strong>
            <p>Hassle-free 30-day policy</p>
          </div>
        </div>
        <div className="perk-card">
          <span className="perk-icon">💬</span>
          <div>
            <strong>24/7 Support</strong>
            <p>Always here to help</p>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} ShopEasy — React &amp; Express Shopping Cart Demo</p>
      </div>
    </footer>
  );
}

export default Footer;
