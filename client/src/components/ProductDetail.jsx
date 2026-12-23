import React, { useState } from "react";

function ProductDetail({
  product,
  loading,
  onClose,
  onAddToCart,
  isAdding,
  isJustAdded,
  isWishlisted,
  onToggleWishlist,
}) {
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!loading && !product) return null;

  const images = product?.images?.length
    ? product.images
    : product?.thumbnail
    ? [product.thumbnail]
    : [];

  const handleAdd = () => {
    onAddToCart(product.id, quantity);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          ×
        </button>

        {loading ? (
          <div className="modal-loading">
            <div className="spinner" />
            <p>Loading product details...</p>
          </div>
        ) : (
          <>
            <div className="detail-layout">
              <div className="detail-gallery">
                <div className="detail-img-wrap">
                  {product.discountPercentage > 0 && (
                    <span className="discount-ribbon">
                      -{Math.round(product.discountPercentage)}%
                    </span>
                  )}
                  <img
                    src={images[activeImageIndex] || product.thumbnail}
                    alt={product.title}
                  />
                </div>

                {images.length > 1 && (
                  <div className="thumb-strip">
                    {images.map((src, idx) => (
                      <button
                        key={src}
                        type="button"
                        className={`thumb-btn ${idx === activeImageIndex ? "active" : ""}`}
                        onClick={() => setActiveImageIndex(idx)}
                      >
                        <img src={src} alt={`${product.title} ${idx + 1}`} />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="detail-info">
                <span className="product-category cat-purple">
                  {product.category}
                </span>
                <h2>{product.title}</h2>
                {product.brand && (
                  <p className="detail-brand">
                    Brand: <strong>{product.brand}</strong>
                  </p>
                )}

                <p className="detail-description">{product.description}</p>

                <div className="detail-stats">
                  <span className="stat-pill">★ {product.rating}</span>
                  <span className="stat-pill stock-pill">
                    📦 {product.stock} in stock
                  </span>
                </div>

                <div className="detail-price">${product.price.toFixed(2)}</div>

                <div className="detail-controls">
                  <div className="qty-picker">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      −
                    </button>
                    <span key={quantity} className="qty-value">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(product.stock || 99, q + 1))
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    className={`btn ${isJustAdded ? "btn-success" : "btn-gradient"}`}
                    onClick={handleAdd}
                    disabled={product.stock === 0 || isAdding}
                  >
                    {isAdding
                      ? "Adding..."
                      : isJustAdded
                      ? "✓ Added!"
                      : `Add ${quantity} to Cart`}
                  </button>

                  <button
                    type="button"
                    className={`btn btn-wish ${isWishlisted ? "liked" : ""}`}
                    onClick={() => onToggleWishlist(product.id)}
                    aria-label="Toggle wishlist"
                  >
                    {isWishlisted ? "♥" : "♡"}
                  </button>
                </div>

                <div className="trust-mini-row">
                  {product.shippingInformation && (
                    <span>🚚 {product.shippingInformation}</span>
                  )}
                  {product.warrantyInformation && (
                    <span>🛡️ {product.warrantyInformation}</span>
                  )}
                  {product.returnPolicy && <span>↩️ {product.returnPolicy}</span>}
                </div>
              </div>
            </div>

            {product.reviews && product.reviews.length > 0 && (
              <div className="reviews-section">
                <h3>Customer Reviews ({product.reviews.length})</h3>
                <div className="reviews-grid">
                  {product.reviews.slice(0, 3).map((review, idx) => (
                    <div key={idx} className="review-card">
                      <div className="review-top">
                        <strong>{review.reviewerName}</strong>
                        <span className="review-stars">
                          {"★".repeat(Math.round(review.rating))}
                        </span>
                      </div>
                      <p>{review.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default ProductDetail;
