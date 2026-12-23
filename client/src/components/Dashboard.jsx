import React, { useMemo } from "react";

function Dashboard({
  products,
  cartItems,
  summary,
  wishlistCount,
  onViewDetails,
  onAddToCart,
  onGoToProducts,
  onGoToCart,
  onSelectCategoryAndBrowse,
}) {
  const stats = useMemo(() => {
    const totalProducts = products.length;
    const categoryMap = {};
    let ratingSum = 0;
    let totalStock = 0;

    products.forEach((p) => {
      ratingSum += Number(p.rating) || 0;
      totalStock += Number(p.stock) || 0;
      if (!categoryMap[p.category]) {
        categoryMap[p.category] = { name: p.category, count: 0, priceSum: 0 };
      }
      categoryMap[p.category].count += 1;
      categoryMap[p.category].priceSum += Number(p.price) || 0;
    });

    const categories = Object.values(categoryMap)
      .map((c) => ({
        ...c,
        avgPrice: c.count ? c.priceSum / c.count : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const maxCatCount = categories[0]?.count || 1;
    const avgRating = totalProducts ? (ratingSum / totalProducts).toFixed(2) : "0.00";

    const topRated = [...products]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4);

    const topDeals = [...products]
      .sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0))
      .slice(0, 4);

    return {
      totalProducts,
      categoryCount: categories.length,
      categories,
      maxCatCount,
      avgRating,
      totalStock,
      topRated,
      topDeals,
    };
  }, [products]);

  const barColors = [
    "bar-teal",
    "bar-coral",
    "bar-blue",
    "bar-amber",
    "bar-emerald",
  ];

  return (
    <section className="dashboard-view">
      <div className="dash-header">
        <div>
          <h1>Store Dashboard</h1>
          <p>Live overview of products, categories, deals, and your cart.</p>
        </div>
        <div className="dash-header-actions">
          <button
            type="button"
            className="btn btn-soft"
            onClick={onGoToProducts}
          >
            Browse Store
          </button>
          <button
            type="button"
            className="btn btn-primary-brand"
            onClick={onGoToCart}
          >
            Open Cart ({summary.totalItems})
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card kpi-teal">
          <div className="kpi-top">
            <span className="kpi-label">Total Products</span>
            <span className="kpi-icon">📦</span>
          </div>
          <strong className="kpi-value">{stats.totalProducts}</strong>
          <span className="kpi-sub">{stats.totalStock} units in stock</span>
        </div>

        <div className="kpi-card kpi-blue">
          <div className="kpi-top">
            <span className="kpi-label">Categories</span>
            <span className="kpi-icon">🗂️</span>
          </div>
          <strong className="kpi-value">{stats.categoryCount}</strong>
          <span className="kpi-sub">Active store sections</span>
        </div>

        <div className="kpi-card kpi-coral">
          <div className="kpi-top">
            <span className="kpi-label">Cart Value</span>
            <span className="kpi-icon">🛒</span>
          </div>
          <strong className="kpi-value">
            ${Number(summary.grandTotal || 0).toFixed(2)}
          </strong>
          <span className="kpi-sub">{summary.totalItems} item(s) in cart</span>
        </div>

        <div className="kpi-card kpi-amber">
          <div className="kpi-top">
            <span className="kpi-label">Avg. Rating</span>
            <span className="kpi-icon">⭐</span>
          </div>
          <strong className="kpi-value">{stats.avgRating}</strong>
          <span className="kpi-sub">{wishlistCount} saved in wishlist</span>
        </div>
      </div>

      {/* Middle Row: Category Chart + Cart Snapshot */}
      <div className="dash-grid-two">
        <div className="dash-panel">
          <div className="panel-head">
            <h3>Products by Category</h3>
            <span className="panel-tag">Click to filter</span>
          </div>

          {stats.categories.length === 0 ? (
            <p className="muted-note">No product data loaded yet.</p>
          ) : (
            <div className="bar-chart">
              {stats.categories.map((cat, idx) => {
                const widthPct = Math.round((cat.count / stats.maxCatCount) * 100);
                return (
                  <button
                    key={cat.name}
                    type="button"
                    className="bar-row"
                    onClick={() => onSelectCategoryAndBrowse(cat.name)}
                  >
                    <div className="bar-meta">
                      <span className="bar-name">{cat.name}</span>
                      <span className="bar-num">
                        {cat.count} items • avg ${cat.avgPrice.toFixed(0)}
                      </span>
                    </div>
                    <div className="bar-track">
                      <div
                        className={`bar-fill ${barColors[idx % barColors.length]}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="dash-panel">
          <div className="panel-head">
            <h3>Live Cart Snapshot</h3>
            <span className="panel-tag">{summary.uniqueItems} unique</span>
          </div>

          {cartItems.length === 0 ? (
            <div className="dash-empty">
              <span className="empty-mini-icon">🛍️</span>
              <p>Your cart is empty right now.</p>
              <button
                type="button"
                className="btn btn-primary-brand"
                onClick={onGoToProducts}
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="dash-cart-list">
              {cartItems.slice(0, 4).map((item) => (
                <div key={item.id} className="dash-mini-item">
                  <img src={item.thumbnail} alt={item.title} />
                  <div className="dash-mini-info">
                    <strong>{item.title}</strong>
                    <span>
                      Qty {item.quantity} × ${item.price.toFixed(2)}
                    </span>
                  </div>
                  <span className="dash-mini-price">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}

              <div className="dash-cart-footer">
                <div>
                  <span>Subtotal</span>
                  <strong>${Number(summary.subtotal).toFixed(2)}</strong>
                </div>
                <button
                  type="button"
                  className="btn btn-primary-brand"
                  onClick={onGoToCart}
                >
                  View Full Cart
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Top Rated + Best Deals */}
      <div className="dash-grid-two">
        <div className="dash-panel">
          <div className="panel-head">
            <h3>Top Rated Products</h3>
            <span className="panel-tag">Highest stars</span>
          </div>
          <div className="dash-list">
            {stats.topRated.map((p) => (
              <div
                key={p.id}
                className="dash-mini-item clickable"
                onClick={() => onViewDetails(p.id)}
              >
                <img src={p.thumbnail} alt={p.title} />
                <div className="dash-mini-info">
                  <strong>{p.title}</strong>
                  <span className="rating-inline">★ {p.rating}</span>
                </div>
                <span className="dash-mini-price">${p.price.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-panel">
          <div className="panel-head">
            <h3>Hot Discount Deals</h3>
            <span className="panel-tag deal-tag">Save big</span>
          </div>
          <div className="dash-list">
            {stats.topDeals.map((p) => (
              <div key={p.id} className="dash-mini-item">
                <img
                  src={p.thumbnail}
                  alt={p.title}
                  className="clickable"
                  onClick={() => onViewDetails(p.id)}
                />
                <div
                  className="dash-mini-info clickable"
                  onClick={() => onViewDetails(p.id)}
                >
                  <strong>{p.title}</strong>
                  <span className="deal-pill-inline">
                    -{Math.round(p.discountPercentage)}% OFF
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-soft btn-xs"
                  onClick={() => onAddToCart(p.id, 1)}
                >
                  + Add
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Dashboard;
