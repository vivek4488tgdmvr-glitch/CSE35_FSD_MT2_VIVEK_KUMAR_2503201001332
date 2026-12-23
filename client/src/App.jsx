import React, { useEffect, useMemo, useState } from "react";
import Navbar from "./components/Navbar";
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import ProductDetail from "./components/ProductDetail";
import Dashboard from "./components/Dashboard";
import Wishlist from "./components/Wishlist";
import Cart from "./components/Cart";
import CheckoutModal from "./components/CheckoutModal";
import Footer from "./components/Footer";

// React talks ONLY to our Express backend
const API_URL = "http://localhost:5000";

const emptySummary = {
  uniqueItems: 0,
  totalItems: 0,
  subtotal: 0,
  shipping: 0,
  freeShippingThreshold: 50,
  tax: 0,
  grandTotal: 0,
};

function App() {
  const [activeView, setActiveView] = useState("products");

  const [products, setProducts] = useState([]);
  const [catalogCache, setCatalogCache] = useState({});
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("featured");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [cartItems, setCartItems] = useState([]);
  const [summary, setSummary] = useState(emptySummary);
  const [loadingCart, setLoadingCart] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [justAddedId, setJustAddedId] = useState(null);

  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [checkoutTotal, setCheckoutTotal] = useState(null);

  const [wishlistItems, setWishlistItems] = useState(() => {
    try {
      const saved = localStorage.getItem("shopeasy_wishlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem("shopeasy_recent_searches");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem("shopeasy_wishlist", JSON.stringify(wishlistItems));
    } catch {
      // ignore storage quota errors
    }
  }, [wishlistItems]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "shopeasy_recent_searches",
        JSON.stringify(recentSearches)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [recentSearches]);

  const cachedProductList = useMemo(
    () => Object.values(catalogCache),
    [catalogCache]
  );

  const saveRecentSearch = (term) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (t) => t.toLowerCase() !== cleaned.toLowerCase()
      );
      return [cleaned, ...filtered].slice(0, 6);
    });
  };

  const wishlistIds = useMemo(
    () => wishlistItems.map((item) => item.id),
    [wishlistItems]
  );

  const showToast = (text, type = "success") => {
    const id = Date.now();
    setToast({ id, text, type });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 2600);
  };

  // Unique categories for quick filter chips
  const allCategories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ["all", ...unique];
  }, [products]);

  const visibleProducts = useMemo(() => {
    const filtered =
      selectedCategory === "all"
        ? [...products]
        : products.filter((p) => p.category === selectedCategory);

    if (sortBy === "price-asc") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating-desc") {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "discount-desc") {
      filtered.sort(
        (a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0)
      );
    }

    return filtered;
  }, [products, selectedCategory, sortBy]);

  const cacheProducts = (list) => {
    setCatalogCache((prev) => {
      const next = { ...prev };
      list.forEach((p) => {
        next[p.id] = p;
      });
      return next;
    });
  };

  // GET /products
  const fetchProducts = async () => {
    setLoadingProducts(true);
    setProductsError("");
    try {
      const res = await fetch(`${API_URL}/products`);
      if (!res.ok) throw new Error("Failed to load products");
      const data = await res.json();
      const list = data.products || [];
      setProducts(list);
      cacheProducts(list);
      setActiveQuery("");
      setSelectedCategory("all");
    } catch (err) {
      setProductsError(
        "Could not load products. Make sure the Express server is running on port 5000."
      );
    } finally {
      setLoadingProducts(false);
    }
  };

  // GET /products/search?q=...
  const runSearchQuery = async (rawQuery) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      fetchProducts();
      return;
    }

    setSearchTerm(trimmed);
    setLoadingProducts(true);
    setProductsError("");
    try {
      const res = await fetch(
        `${API_URL}/products/search?q=${encodeURIComponent(trimmed)}`
      );
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      const list = data.products || [];
      setProducts(list);
      cacheProducts(list);
      setActiveQuery(trimmed);
      setSelectedCategory("all");
      saveRecentSearch(trimmed);
    } catch (err) {
      setProductsError("Search failed. Please try again.");
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleSearch = () => runSearchQuery(searchTerm);

  const handleRemoveRecent = (term) => {
    setRecentSearches((prev) => prev.filter((t) => t !== term));
  };

  const handleClearHistory = () => {
    setRecentSearches([]);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSortBy("featured");
    fetchProducts();
  };

  // Toggle favorite item in Wishlist
  const handleToggleWishlist = (productId) => {
    const exists = wishlistItems.some((item) => item.id === productId);
    if (exists) {
      setWishlistItems((prev) => prev.filter((item) => item.id !== productId));
      showToast("Removed from wishlist", "info");
      return;
    }

    const found =
      catalogCache[productId] ||
      products.find((p) => p.id === productId) ||
      (selectedProduct?.id === productId ? selectedProduct : null);

    if (found) {
      setWishlistItems((prev) => [found, ...prev]);
      showToast("Saved to wishlist!", "success");
    }
  };

  // GET /products/:id
  const handleViewDetails = async (productId) => {
    setLoadingDetail(true);
    setSelectedProduct(null);
    try {
      const res = await fetch(`${API_URL}/products/${productId}`);
      if (!res.ok) throw new Error("Failed to fetch product details");
      const data = await res.json();
      setSelectedProduct(data);
      cacheProducts([data]);
    } catch (err) {
      showToast("Failed to load product details.", "error");
    } finally {
      setLoadingDetail(false);
    }
  };

  // GET /cart and GET /cart/summary
  const refreshCart = async () => {
    try {
      const [cartRes, summaryRes] = await Promise.all([
        fetch(`${API_URL}/cart`),
        fetch(`${API_URL}/cart/summary`),
      ]);
      if (cartRes.ok) {
        const cartData = await cartRes.json();
        setCartItems(cartData);
      }
      if (summaryRes.ok) {
        const summaryData = await summaryRes.json();
        setSummary(summaryData);
      }
    } catch (err) {
      console.error("Failed to load cart:", err);
    } finally {
      setLoadingCart(false);
    }
  };

  // POST /cart
  const handleAddToCart = async (productId, quantity = 1) => {
    setAddingId(productId);
    try {
      const res = await fetch(`${API_URL}/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });
      if (!res.ok) throw new Error("Could not add item");
      await refreshCart();
      setJustAddedId(productId);
      setTimeout(() => {
        setJustAddedId((curr) => (curr === productId ? null : curr));
      }, 1200);
      showToast("Added to your cart!", "success");
    } catch (err) {
      showToast("Error adding item to cart", "error");
    } finally {
      setAddingId(null);
    }
  };

  // PUT /cart/:id
  const handleUpdateQuantity = async (productId, newQuantity) => {
    try {
      const res = await fetch(`${API_URL}/cart/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQuantity }),
      });
      if (!res.ok) throw new Error("Failed to update quantity");
      await refreshCart();
    } catch (err) {
      showToast("Could not update quantity", "error");
    }
  };

  // DELETE /cart/:id
  const handleRemoveItem = async (productId) => {
    try {
      const res = await fetch(`${API_URL}/cart/${productId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove item");
      await refreshCart();
      showToast("Item removed from cart", "info");
    } catch (err) {
      showToast("Could not remove item", "error");
    }
  };

  // DELETE /cart/
  const clearCartOnServer = async () => {
    const res = await fetch(`${API_URL}/cart/`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to clear cart");
    setAppliedCoupon("");
    await refreshCart();
  };

  const handleClearCart = async () => {
    if (!window.confirm("Remove all items from your cart?")) return;
    try {
      await clearCartOnServer();
      showToast("Cart cleared", "info");
    } catch (err) {
      showToast("Could not clear cart", "error");
    }
  };

  const handleConfirmOrder = async () => {
    await clearCartOnServer();
  };

  useEffect(() => {
    fetchProducts();
    refreshCart();
  }, []);

  return (
    <div className="app">
      <div className="bg-blob blob-1" aria-hidden="true" />
      <div className="bg-blob blob-2" aria-hidden="true" />

      <Navbar
        activeView={activeView}
        onChangeView={setActiveView}
        cartCount={summary.totalItems}
        wishlistCount={wishlistItems.length}
      />

      <main className="container main-content">
        {activeView === "products" && (
          <div key="products-view" className="view-fade">
            <SearchBar
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              onSearchSubmit={handleSearch}
              onQuickSearch={runSearchQuery}
              onClearSearch={handleClearSearch}
              onViewProduct={handleViewDetails}
              cachedProducts={cachedProductList}
              recentSearches={recentSearches}
              onRemoveRecent={handleRemoveRecent}
              onClearHistory={handleClearHistory}
              activeQuery={activeQuery}
              resultCount={products.length}
            />
            <ProductList
              products={visibleProducts}
              allCategories={allCategories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              sortBy={sortBy}
              onSortChange={setSortBy}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              loading={loadingProducts}
              error={productsError}
              activeQuery={activeQuery}
              onViewDetails={handleViewDetails}
              onAddToCart={handleAddToCart}
              addingId={addingId}
              justAddedId={justAddedId}
              onClearSearch={handleClearSearch}
            />
          </div>
        )}

        {activeView === "dashboard" && (
          <div key="dashboard-view" className="view-fade">
            <Dashboard
              products={products}
              cartItems={cartItems}
              summary={summary}
              wishlistCount={wishlistItems.length}
              onViewDetails={handleViewDetails}
              onAddToCart={handleAddToCart}
              onGoToProducts={() => setActiveView("products")}
              onGoToCart={() => setActiveView("cart")}
              onSelectCategoryAndBrowse={(cat) => {
                setSelectedCategory(cat);
                setActiveView("products");
              }}
            />
          </div>
        )}

        {activeView === "wishlist" && (
          <div key="wishlist-view" className="view-fade">
            <Wishlist
              items={wishlistItems}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onViewDetails={handleViewDetails}
              onAddToCart={handleAddToCart}
              addingId={addingId}
              justAddedId={justAddedId}
              onBrowseProducts={() => setActiveView("products")}
            />
          </div>
        )}

        {activeView === "cart" && (
          <div key="cart-view" className="view-fade">
            <Cart
              items={cartItems}
              summary={summary}
              loading={loadingCart}
              appliedCoupon={appliedCoupon}
              onApplyCoupon={(code) => {
                setAppliedCoupon(code);
                showToast(`Coupon ${code} applied!`, "success");
              }}
              onRemoveCoupon={() => {
                setAppliedCoupon("");
                showToast("Coupon removed", "info");
              }}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
              onBrowseProducts={() => setActiveView("products")}
              onOpenCheckout={(payable) => setCheckoutTotal(payable)}
            />
          </div>
        )}
      </main>

      <Footer />

      {(loadingDetail || selectedProduct) && (
        <ProductDetail
          key={selectedProduct?.id || "loading"}
          product={selectedProduct}
          loading={loadingDetail}
          onClose={() => {
            setSelectedProduct(null);
            setLoadingDetail(false);
          }}
          onAddToCart={handleAddToCart}
          isAdding={selectedProduct && addingId === selectedProduct.id}
          isJustAdded={selectedProduct && justAddedId === selectedProduct.id}
          isWishlisted={
            selectedProduct ? wishlistIds.includes(selectedProduct.id) : false
          }
          onToggleWishlist={handleToggleWishlist}
        />
      )}

      {checkoutTotal !== null && (
        <CheckoutModal
          totalAmount={checkoutTotal}
          itemCount={summary.totalItems}
          onClose={() => {
            setCheckoutTotal(null);
            setActiveView("products");
          }}
          onConfirmOrder={handleConfirmOrder}
        />
      )}

      {toast && (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          <span>
            {toast.type === "success"
              ? "✓"
              : toast.type === "error"
              ? "!"
              : "i"}
          </span>
          {toast.text}
        </div>
      )}
    </div>
  );
}

export default App;
