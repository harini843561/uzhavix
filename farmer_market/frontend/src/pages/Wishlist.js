import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useCart } from '../context/CartContext';

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const fetchWishlist = () => API.get('/wishlist/').then(r => setItems(r.data));
  useEffect(() => { fetchWishlist(); }, []);

  const remove = async (productId) => {
    await API.post('/wishlist/', { product: productId });
    fetchWishlist();
  };

  if (items.length === 0) return (
    <div className="page" style={{ textAlign:'center', paddingTop:60 }}>
      <div style={{ fontSize:64 }}>❤️</div>
      <h3 style={{ marginTop:16, color:'#555' }}>Your wishlist is empty</h3>
    </div>
  );

  return (
    <div className="page" style={{ maxWidth:700 }}>
      <div className="page-title">My Wishlist ❤️</div>
      <div className="product-grid">
        {items.map(item => (
          <div key={item.id} className="card product-card"
            onClick={() => navigate(`/product/${item.product_detail?.id}`)}>
            <img src={item.product_detail?.image
              ? `http://localhost:8000${item.product_detail.image}`
              : 'https://via.placeholder.com/220x180?text=🌾'} alt="" />
            <div className="info">
              <div className="name">{item.product_detail?.name}</div>
              <div className="price">₹{item.product_detail?.price_per_kg}/kg</div>
              <div style={{ display:'flex', gap:6, marginTop:8 }}>
                <button className="btn btn-green btn-sm"
                  onClick={e => { e.stopPropagation(); addToCart(item.product_detail?.id); }}>
                  Add to Cart
                </button>
                <button className="btn btn-red btn-sm"
                  onClick={e => { e.stopPropagation(); remove(item.product_detail?.id); }}>
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
