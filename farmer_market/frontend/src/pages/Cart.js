import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, removeFromCart } = useCart();
  const navigate = useNavigate();
  const items = cart?.items || [];

  if (items.length === 0) return (
    <div className="page" style={{ textAlign: 'center', paddingTop: 60 }}>
      <div style={{ fontSize: 64 }}>🛒</div>
      <h3 style={{ marginTop: 16, color: '#555' }}>Your cart is empty</h3>
      <button className="btn btn-green" style={{ marginTop: 20 }} onClick={() => navigate('/home')}>
        Browse Products
      </button>
    </div>
  );

  return (
    <div className="page" style={{ maxWidth: 700 }}>
      <div className="page-title">Your Cart</div>
      <div className="card">
        {items.map(item => (
          <div key={item.id} className="cart-item">
            <img src={item.product_detail?.image
              ? `http://localhost:8000${item.product_detail.image}`
              : 'https://via.placeholder.com/80?text=🌾'} alt="" />
            <div className="details">
              <div className="item-name">{item.product_detail?.name}</div>
              <div style={{ fontSize: 13, color: '#888' }}>{item.quantity} kg × ₹{item.product_detail?.price_per_kg}</div>
              <div className="item-price">₹{item.total_price}</div>
            </div>
            <button className="btn btn-red btn-sm" onClick={() => removeFromCart(item.id)}>Remove</button>
          </div>
        ))}
        <div style={{ padding: 16, borderTop: '2px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 700 }}>Total: ₹{cart?.cart_total}</div>
          <button className="btn btn-green" onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
        </div>
      </div>
    </div>
  );
}
