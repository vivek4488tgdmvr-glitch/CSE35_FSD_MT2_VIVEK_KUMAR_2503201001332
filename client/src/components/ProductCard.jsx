import React from "react";

const CATEGORY_COLORS = {
  beauty: "cat-pink",
  fragrances: "cat-purple",
  furniture: "cat-amber",
  groceries: "cat-green",
  smartphones: "cat-blue",
  laptops: "cat-indigo",
};

function ProductCard({
  product,
  onViewDetails,
  onAddToCart,
  isAdding,
  isJustAdded,
  isWishlisted,
  onToggleWishlist,
  index,
}) {
  const categoryClass = CATEGORY_COLORS[product.category] || "cat-teal";

  return (
    <div
      className="product-card"
      style={{ animationDelay: `${Math.min(index * 45, 360)}ms` }}
    >
      <div
        className="product-img-wrap"
        onClick={() => onViewDetails(product.id)}
      >
        {product.discountPercentage > 0 && (
          <span className="discount-ribbon">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
        <button
          type="button"
          className={`heart-btn ${isWishlisted ? "liked" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          {isWishlisted ? "♥" : "♡"}
        </button>
        <img src={product.thumbnail} alt={product.title} loading="lazy" />
      </div>

      <div className="product-body">
        <div className="product-top-row">
          <span className={`product-category ${categoryClass}`}>
            {product.category}
          </span>
          <span className="product-rating">★ {product.rating}</span>
        </div>

        <h3
          className="product-title"
          onClick={() => onViewDetails(product.id)}
        >
          {product.title}
        </h3>

        <div className="product-price-row">
          <span className="product-price">${product.price.toFixed(2)}</span>
          <span
            className={`stock-tag ${
              product.stock > 0 ? "in-stock" : "out-of-stock"
            }`}
          >
            {product.stock > 0 ? `${product.stock} left` : "Out of stock"}
          </span>
        </div>

        <div className="product-actions">
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => onViewDetails(product.id)}
          >
            Details
          </button>
          <button
            type="button"
            className={`btn ${isJustAdded ? "btn-success" : "btn-gradient"}`}
            onClick={() => onAddToCart(product.id, 1)}
            disabled={product.stock === 0 || isAdding}
          >
            {isAdding
              ? "Adding..."
              : isJustAdded
              ? "✓ Added!"
              : "+ Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
