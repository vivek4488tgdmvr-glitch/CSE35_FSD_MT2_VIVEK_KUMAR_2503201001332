# ShopEasy — Responsive Shopping Cart Application

A full-stack responsive shopping cart application built with a **React (Vite)** frontend and an **Express.js** backend. All product data is fetched from [DummyJSON Products API](https://dummyjson.com/products) strictly through the Express backend — the React client communicates **only** with the local Express server (`http://localhost:5000`).

---

## Architecture Overview

```text
React Frontend (localhost:5173)
        │
        │  REST API requests (fetch)
        ▼
Express Backend (localhost:5000)
        │
        ├──► https://dummyjson.com/products  (Product catalog & search source)
        └──► In-memory cart store            (Cart CRUD & summary calculation)
```

---

## Project Structure

```text
.
├── server/
│   ├── package.json
│   └── server.js              # Express REST API server
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx           # React entry point
│       ├── App.jsx            # State management & API integration
│       ├── App.css            # Responsive purple theme & animations
│       └── components/
│           ├── Navbar.jsx         # Sticky navigation with live badges
│           ├── SearchBar.jsx      # Search, autocomplete, history, voice search
│           ├── ProductList.jsx    # Category chips, sorting & skeleton loader
│           ├── ProductCard.jsx    # Product card with wishlist & quick add
│           ├── ProductDetail.jsx  # Modal with gallery, info & reviews
│           ├── Dashboard.jsx      # Live store & cart analytics overview
│           ├── Wishlist.jsx       # Saved favorite products view
│           ├── Cart.jsx           # Free delivery bar, coupons & summary
│           ├── CartItem.jsx       # Quantity controls & remove action
│           ├── CheckoutModal.jsx  # Checkout form & order confirmation
│           └── Footer.jsx         # Store perks & footer
├── Screenshots/               # Application UI screenshots
├── .gitignore
└── README.md
```

---

## Backend API Endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Health check confirming the API is running |
| `GET` | `/products` | Fetch all products from DummyJSON (`limit=30`) |
| `GET` | `/products/search?q=phone` | Search products matching query `q` |
| `GET` | `/products/:id` | Fetch single product details by ID |
| `POST` | `/cart` | Add an item to cart (`{ productId, quantity }`) |
| `GET` | `/cart` | Retrieve all items currently in the cart |
| `PUT` | `/cart/:id` | Update quantity of a cart item (`{ quantity }`; removes if `<= 0`) |
| `DELETE` | `/cart/:id` | Delete a specific item from the cart |
| `DELETE` | `/cart/` | Clear all items from the cart |
| `GET` | `/cart/summary` | Get `uniqueItems`, `totalItems`, `subtotal`, `shipping`, `freeShippingThreshold`, `tax`, and `grandTotal` |

### Key Backend Details
- **Route Ordering:** `GET /products/search` is registered **before** `GET /products/:id` so Express does not treat `"search"` as a product ID.
- **Server-Side Pricing:** `POST /cart` fetches authoritative product details from DummyJSON on the server before storing the item.
- **CORS Enabled:** `app.use(cors())` allows cross-origin requests from the Vite dev server (`http://localhost:5173`).
- **Shipping & Tax Logic:**
  - Free delivery on orders of `$50` or more (`$5` below `$50`, `$0` when empty).
  - Tax is calculated at `10%` of the subtotal.
- **In-Memory Storage:** The cart is stored in a server-side array (`let cart = []`), so restarting the Node process resets the cart.

---

## Frontend Features

- **Products Storefront:** Responsive CSS Grid layout with smooth entrance animations, shimmer skeleton loaders, discount ribbons, ratings, stock counts, category filter chips, and sorting (*Featured*, *Price Low–High*, *Price High–Low*, *Top Rated*, *Biggest Discount*).
- **Enhanced Search Bar:**
  - Live quick-match autocomplete dropdown as you type.
  - Persistent recent searches history (`localStorage`) with individual remove and clear options.
  - Trending quick-search chips (`phone`, `laptop`, `perfume`, `watch`, `mascara`, `chair`).
  - Browser voice search (`SpeechRecognition` API, shown when supported).
  - Inline clear button and result count indicator.
- **Product Detail Modal:** Multi-image clickable gallery, brand, description, rating, stock count, shipping/warranty/return details, customer reviews from DummyJSON, quantity picker, wishlist toggle, and add-to-cart action.
- **Live Dashboard:**
  - KPI cards for total products/stock, categories, cart value, and average rating.
  - Interactive horizontal bar chart showing product count and average price per category (click any bar to filter in the store).
  - Live cart snapshot widget, top-rated products list, and hottest discount deals with one-click add.
- **Wishlist:** Save and manage favorite products with `localStorage` persistence and a live navbar counter badge.
- **Shopping Cart & Checkout:**
  - Increment/decrement quantity (`PUT /cart/:id`), remove single item (`DELETE /cart/:id`), or clear cart (`DELETE /cart/`).
  - Free delivery progress bar toward `$50`.
  - Coupon codes: **`SAVE10`** (`10%` off) and **`WELCOME20`** (`20%` off).
  - Express checkout modal with form validation, payment method selector, generated order ID, and automatic cart clearing on confirmation.
- **Responsive Design & Accessibility:** Adapts smoothly across desktop, tablet, and mobile screens, and respects `prefers-reduced-motion`.

---

## How to Run Locally

### Prerequisites
- **Node.js** `v18+` (recommended `v20+` / `v22+` for built-in `fetch`)
- **npm**

### 1. Start the Backend (Express)
```bash
cd server
npm install
npm start
```
The server starts at `http://localhost:5000`.

### 2. Start the Frontend (React + Vite)
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 3. Production Build (Frontend)
```bash
cd client
npm run build
```

---

## Testing Backend Endpoints (Optional)

With the Express server running:

```bash
# Get all products
curl http://localhost:5000/products

# Search products
curl "http://localhost:5000/products/search?q=phone"

# Get product by ID
curl http://localhost:5000/products/1

# Add item to cart
curl -X POST http://localhost:5000/cart -H "Content-Type: application/json" -d '{"productId":1,"quantity":2}'

# View cart & summary
curl http://localhost:5000/cart
curl http://localhost:5000/cart/summary

# Update item quantity
curl -X PUT http://localhost:5000/cart/1 -H "Content-Type: application/json" -d '{"quantity":3}'

# Delete single item / clear cart
curl -X DELETE http://localhost:5000/cart/1
curl -X DELETE http://localhost:5000/cart/
```

---

## Screenshots

UI screenshots of the application (products view, search, product details, dashboard, wishlist, cart, and checkout flow) are available in the [`Screenshots/`](./Screenshots) folder.
