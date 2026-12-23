const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;
const DUMMY_API = "https://dummyjson.com/products";

app.use(cors());
app.use(express.json());

// In-memory cart storage
let cart = [];

const FREE_SHIPPING_THRESHOLD = 50;
const SHIPPING_FEE = 5;

// Helper to compute cart summary
function getCartSummary() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const tax = Number((subtotal * 0.1).toFixed(2));
  const grandTotal = Number((subtotal + tax + shipping).toFixed(2));

  return {
    uniqueItems: cart.length,
    totalItems,
    subtotal,
    shipping,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    tax,
    grandTotal,
  };
}

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Shopping Cart API is running" });
});

// GET /products - Get all products from DummyJSON
app.get("/products", async (req, res) => {
  try {
    const response = await fetch(`${DUMMY_API}?limit=30`);
    if (!response.ok) {
      return res.status(response.status).json({ error: "Failed to fetch products" });
    }
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("Error fetching products:", err.message);
    res.status(500).json({ error: "Server error while fetching products" });
  }
});

// GET /products/search?q=phone - Search products (must be BEFORE /products/:id)
app.get("/products/search", async (req, res) => {
  const query = (req.query.q || "").trim();

  if (!query) {
    return res.status(400).json({ error: "Search query 'q' is required" });
  }

  try {
    const response = await fetch(
      `${DUMMY_API}/search?q=${encodeURIComponent(query)}`
    );
    if (!response.ok) {
      return res.status(response.status).json({ error: "Search request failed" });
    }
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("Error searching products:", err.message);
    res.status(500).json({ error: "Server error while searching products" });
  }
});

// GET /products/:id - Get single product by id
app.get("/products/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const response = await fetch(`${DUMMY_API}/${encodeURIComponent(id)}`);
    if (response.status === 404) {
      return res.status(404).json({ error: "Product not found" });
    }
    if (!response.ok) {
      return res.status(response.status).json({ error: "Failed to fetch product" });
    }
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("Error fetching product:", err.message);
    res.status(500).json({ error: "Server error while fetching product" });
  }
});

// GET /cart/summary - Cart summary (must be BEFORE any /cart/:id GET route)
app.get("/cart/summary", (req, res) => {
  res.json(getCartSummary());
});

// GET /cart - Show all items in cart
app.get("/cart", (req, res) => {
  res.json(cart);
});

// POST /cart - Add item to cart
app.post("/cart", async (req, res) => {
  const { productId, id, quantity = 1 } = req.body;
  const targetId = Number(productId ?? id);
  const qty = Number(quantity);

  if (!targetId || Number.isNaN(targetId)) {
    return res.status(400).json({ error: "Valid productId is required" });
  }
  if (!Number.isInteger(qty) || qty < 1) {
    return res.status(400).json({ error: "Quantity must be a positive integer" });
  }

  try {
    const existingItem = cart.find((item) => item.id === targetId);

    if (existingItem) {
      existingItem.quantity += qty;
      return res.status(200).json({
        message: "Cart item quantity updated",
        item: existingItem,
        cart,
      });
    }

    // Fetch authoritative product details from DummyJSON
    const response = await fetch(`${DUMMY_API}/${targetId}`);
    if (response.status === 404) {
      return res.status(404).json({ error: "Product not found" });
    }
    if (!response.ok) {
      return res.status(response.status).json({ error: "Failed to fetch product info" });
    }

    const product = await response.json();
    const newItem = {
      id: product.id,
      title: product.title,
      price: product.price,
      thumbnail: product.thumbnail,
      category: product.category,
      stock: product.stock,
      quantity: qty,
    };

    cart.push(newItem);
    res.status(201).json({
      message: "Item added to cart",
      item: newItem,
      cart,
    });
  } catch (err) {
    console.error("Error adding to cart:", err.message);
    res.status(500).json({ error: "Server error while adding item to cart" });
  }
});

// PUT /cart/:id - Update item quantity
app.put("/cart/:id", (req, res) => {
  const itemId = Number(req.params.id);
  const qty = Number(req.body.quantity);

  if (Number.isNaN(qty) || !Number.isInteger(qty)) {
    return res.status(400).json({ error: "Quantity must be an integer" });
  }

  const index = cart.findIndex((item) => item.id === itemId);
  if (index === -1) {
    return res.status(404).json({ error: "Item not found in cart" });
  }

  // If quantity is 0 or less, remove the item
  if (qty <= 0) {
    const removed = cart.splice(index, 1)[0];
    return res.json({
      message: "Item removed from cart",
      removed,
      cart,
    });
  }

  cart[index].quantity = qty;
  res.json({
    message: "Quantity updated",
    item: cart[index],
    cart,
  });
});

// DELETE /cart/:id - Remove single item from cart
app.delete("/cart/:id", (req, res) => {
  const itemId = Number(req.params.id);
  const index = cart.findIndex((item) => item.id === itemId);

  if (index === -1) {
    return res.status(404).json({ error: "Item not found in cart" });
  }

  const removed = cart.splice(index, 1)[0];
  res.json({
    message: "Item deleted from cart",
    removed,
    cart,
  });
});

// DELETE /cart/ - Clear entire cart
app.delete("/cart", (req, res) => {
  cart = [];
  res.json({
    message: "Cart cleared",
    cart,
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
