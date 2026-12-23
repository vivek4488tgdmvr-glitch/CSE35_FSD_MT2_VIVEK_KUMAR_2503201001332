import React from "react";
import ProductCard from "./ProductCard";

function ProductList({
  products,
  allCategories,
  selectedCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
  wishlistIds,
  onToggleWishlist,
  loading,
  error,
  activeQuery,
  onViewDetails,
  onAddToCart,
  addingId,
  justAddedId,
  onClearSearch,
}) {
  if (loading) {
    return (
      <section>
        <div className="section-header">
          <h2>Loading amazing products...</h2>
        </div>
        <div className="product-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton-img shimmer" />
              <div className="skeleton-body">
                <div className="skeleton-line short shimmer" />
                <div className="skeleton-line shimmer" />
                <div className="skeleton-line medium shimmer" />
                <div className="skeleton-btn shimmer" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return <p className="status-text error-text">{error}</p>;
  }

  return (
    <section>
      <div className="toolbar-row">
        {allCategories.length > 1 && (
          <div className="category-bar">
            {allCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cat-chip ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => onSelectCategory(cat)}
              >
                {cat === "all" ? "All Items" : cat}
              </button>
            ))}
          </div>
        )}

        <label className="sort-control">
          <span>Sort:</span>
          <select value={sortBy} onChange={(e) => onSortChange(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Top Rated</option>
            <option value="discount-desc">Biggest Discount</option>
          </select>
        </label>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔎</div>
          <h3>
            {activeQuery
              ? `No products found for "${activeQuery}".`
              : "No products available in this category."}
          </h3>
          <button
            type="button"
            className="btn btn-gradient"
            onClick={onClearSearch}
          >
            Show All Products
          </button>
        </div>
      ) : (
        <>
          <div className="section-header">
            <h2>
              {activeQuery
                ? `Search results for "${activeQuery}"`
                : selectedCategory !== "all"
                ? `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}`
                : "Trending Products"}
            </h2>
            <span className="count-label">{products.length} items</span>
          </div>

          <div className="product-grid">
            {products.map((product, index) => (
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
        </>
      )}
    </section>
  );
}

export default ProductList;
