import React from "react";
import ProductCard from "./ProductCard";

function Wishlist({
  items,
  wishlistIds,
  onToggleWishlist,
  onViewDetails,
  onAddToCart,
  addingId,
  justAddedId,
  onBrowseProducts,
}) {
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon float-icon">💖</div>
        <h2>Your wishlist is empty</h2>
        <p>Tap the heart icon on any product to save your favorites here.</p>
        <button
          type="button"
          className="btn btn-gradient"
          onClick={onBrowseProducts}
        >
          Discover Products
        </button>
      </div>
    );
  }

  return (
    <section>
      <div className="section-header">
        <h2>My Wishlist</h2>
        <span className="count-label">{items.length} saved</span>
      </div>

      <div className="product-grid">
        {items.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            index={index}
            isWishlisted={wishlistIds.includes(product.id)}
            onToggleWishlist={onToggleWishlist}
            onViewDetails={onViewDetails}
            onAddToCart={onAddToCart}
            isAdding={addingId === product.id}
            isJustAdded={justAddedId === product.id}
          />
        ))}
      </div>
    </section>
  );
}

export default Wishlist;
