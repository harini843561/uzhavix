import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import API from '../api/axios';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // FIX: image is now full absolute URL from backend serializer
  // Falls back gracefully if broken
  const imgSrc = product.image || null;

  const handleWishlist = async (e) => {
    e.stopPropagation();
    try {
      await API.post('/wishlist/', { product: product.id });
    } catch {
      navigate('/login');
    }
  };

  return (
    <div className="card product-card" onClick={() => navigate(`/product/${product.id}`)}>
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={product.name}
          onError={e => {
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
      ) : null}
      {/* Fallback when no image or broken image */}
      <div style={{
        width: '100%', height: 180,
        background: '#f1f8e9',
        display: imgSrc ? 'none' : 'flex',
        alignItems: 'center', justifyContent: 'center',
        fontSize: 48, color: '#a5d6a7'
      }}>
        🌾
      </div>
      <div className="info">
        <div style={{ fontSize: 11, color: '#888', marginBottom: 2 }}>
          {product.category_name}
        </div>
        <div className="name">{product.name}</div>
        <div className="price">₹{product.price_per_kg}/kg</div>
        <div className="farmer">
          🧑‍🌾 {product.farmer_name} · {product.village || product.farmer_village}
        </div>
        {product.average_rating > 0 && (
          <div style={{ fontSize: 12, color: '#f9a825', marginTop: 2 }}>
            {'★'.repeat(Math.round(product.average_rating))}
            <span style={{ color: '#aaa' }}>
              {'★'.repeat(5 - Math.round(product.average_rating))}
            </span>
            <span style={{ color: '#888', marginLeft: 4 }}>({product.average_rating})</span>
          </div>
        )}
        <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
          <button
            className="btn btn-green btn-sm"
            onClick={e => { e.stopPropagation(); addToCart(product.id); }}
          >
            Add to Cart
          </button>
          <button className="btn btn-outline btn-sm" onClick={handleWishlist}>❤️</button>
        </div>
      </div>
    </div>
  );
}