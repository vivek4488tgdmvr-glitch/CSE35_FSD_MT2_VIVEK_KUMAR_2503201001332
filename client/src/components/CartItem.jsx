import React from "react";

function CartItem({ item, index, onUpdateQuantity, onRemoveItem }) {
  const lineTotal = (item.price * item.quantity).toFixed(2);

  return (
    <div
      className="cart-item"
      style={{ animationDelay: `${Math.min(index * 40, 240)}ms` }}
    >
      <img src={item.thumbnail} alt={item.title} className="cart-item-img" />

      <div className="cart-item-info">
        <span className="product-category cat-blue">{item.category}</span>
        <h3>{item.title}</h3>
        <p className="cart-item-price">${item.price.toFixed(2)} each</p>
      </div>

      <div className="cart-item-actions">
        <div className="qty-picker">
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span key={item.quantity} className="qty-value">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        <span className="cart-item-total">${lineTotal}</span>

        <button
          type="button"
          className="btn btn-danger-outline"
          onClick={() => onRemoveItem(item.id)}
        >
          Remove
        </button>
      </div>
    </div>
  );
}

export default CartItem;
