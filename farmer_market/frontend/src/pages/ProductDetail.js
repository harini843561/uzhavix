
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
const BASE_URL = "http://127.0.0.1:8000";
export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [qty, setQty] = useState(1);
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [msg, setMsg] = useState('');
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
    API.get(`/products/${id}/`).then(r => setProduct(r.data));
    API.get(`/reviews/?product=${id}`).then(r => setReviews(r.data));
    API.get(`/products/${id}/similar/`).then(r => setSimilar(r.data)).catch(() => {});
  }, [id]);

  // Quantity +/- handlers — min 0.5, step 0.5
  const increaseQty = () => setQty(prev => parseFloat((prev + 0.5).toFixed(1)));
  const decreaseQty = () => setQty(prev => prev > 0.5 ? parseFloat((prev - 0.5).toFixed(1)) : 0.5);

  const handleAddToCart = () => {
    addToCart(product.id, qty);
    setMsg('Added to cart!');
    setTimeout(() => setMsg(''), 2000);
  };

  const submitReview = async () => {
    try {
      await API.post('/reviews/', { product: id, rating, comment });
      const r = await API.get(`/reviews/?product=${id}`);
      setReviews(r.data);
      setComment('');
      setMsg('Review submitted!');
      setTimeout(() => setMsg(''), 2000);
    } catch { navigate('/login'); }
  };

  if (!product) return <div className="page">Loading...</div>;

  // FIX: image is now full URL from backend
 const imgSrc = product.image
    ? `${BASE_URL}${product.image}`
    : 'https://placehold.co/400x300?text=No+Image';

  return (
    <div className="page" style={{ maxWidth: 900 }}>

      {msg && <div className="alert alert-success" style={{ marginBottom:16 }}>{msg}</div>}

      {/* Main product card */}
      <div className="card" style={{ display:'flex', flexWrap:'wrap', gap:24, padding:24, marginBottom:24 }}>
        <img src={imgSrc} alt={product.name}
          style={{ width:320, height:280, objectFit:'cover', borderRadius:12 }}
          onError={e => { e.target.src = 'https://placehold.co/320x280?text=No+Image'; }} />

        <div style={{ flex:1, minWidth:240 }}>
          <div style={{ fontSize:12, color:'#888', marginBottom:6 }}>
            {product.category_name}
          </div>
          <h2 style={{ color:'#1b5e20', marginBottom:8, fontSize:26 }}>{product.name}</h2>
          <div style={{ fontSize:28, fontWeight:800, color:'#2e7d32', marginBottom:8 }}>
            ₹{product.price_per_kg}<span style={{ fontSize:15, fontWeight:400 }}>/kg</span>
          </div>
          <div style={{ marginBottom:12 }}>
            {[1,2,3,4,5].map(s => (
              <span key={s} style={{ color: s <= Math.round(product.average_rating) ? '#f9a825' : '#ddd', fontSize:20 }}>★</span>
            ))}
            <span style={{ fontSize:13, color:'#888', marginLeft:6 }}>
              ({reviews.length} reviews)
            </span>
          </div>

          <p style={{ color:'#555', margin:'0 0 16px', lineHeight:1.6 }}>{product.description}</p>

          <div style={{ background:'#f1f8e9', padding:14, borderRadius:10, marginBottom:16 }}>
            <strong>🧑‍🌾 Farmer:</strong> {product.farmer_name}<br />
            <strong>📍 Village:</strong> {product.farmer_village}<br />
            <strong>🏛️ District:</strong> {product.district}<br />
            <strong>📦 Available:</strong> {product.quantity_kg} kg
          </div>

          {/* Quantity +/- buttons */}
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}>
            <span style={{ fontSize:14, fontWeight:500 }}>Quantity (kg):</span>
            <div style={{ display:'flex', alignItems:'center', border:'1.5px solid #2e7d32',
              borderRadius:8, overflow:'hidden' }}>
              <button onClick={decreaseQty} style={{ width:36, height:36, border:'none',
                background:'#f1f8e9', cursor:'pointer', fontSize:20, color:'#2e7d32',
                fontWeight:700 }}>−</button>
              <span style={{ padding:'0 16px', fontWeight:700, fontSize:16, minWidth:40,
                textAlign:'center' }}>{qty}</span>
              <button onClick={increaseQty} style={{ width:36, height:36, border:'none',
                background:'#f1f8e9', cursor:'pointer', fontSize:20, color:'#2e7d32',
                fontWeight:700 }}>+</button>
            </div>
            <span style={{ fontSize:13, color:'#888' }}>
              = ₹{(parseFloat(product.price_per_kg) * qty).toFixed(2)}
            </span>
          </div>

          <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
            <button className="btn btn-green" onClick={handleAddToCart}>
              🛒 Add to Cart
            </button>
            <button className="btn btn-outline" onClick={() => { addToCart(product.id, qty); navigate('/checkout'); }}>
              ⚡ Buy Now
            </button>
            <button className="btn btn-outline" onClick={async () => {
              try { await API.post('/wishlist/', { product: product.id }); setMsg('Wishlist updated!'); setTimeout(()=>setMsg(''),2000); }
              catch { navigate('/login'); }
            }}>❤️</button>
          </div>

          <div style={{ marginTop:12, fontSize:13, color:'#888', display:'flex', gap:16, flexWrap:'wrap' }}>
            <span>🚚 Delivery within district</span>
            <span>↩ Returns within 24h if damaged</span>
          </div>
        </div>
      </div>

      {/* Farmer Story Section */}
      {product.farmer_story && (
        <div className="card" style={{ padding:24, marginBottom:24,
          background:'linear-gradient(135deg, #f1f8e9, #e8f5e9)' }}>
          <h3 style={{ color:'#1b5e20', marginBottom:16, fontSize:18 }}>
            📖 Farmer's Story — {product.farmer_name}
          </h3>
          <div style={{ display:'flex', gap:16, flexWrap:'wrap' }}>
            <div style={{ flex:1, minWidth:200 }}>
              <p style={{ color:'#444', lineHeight:1.8, fontSize:14 }}>
                {product.farmer_story}
              </p>
            </div>
            <div style={{ background:'white', borderRadius:10, padding:16,
              minWidth:160, alignSelf:'flex-start' }}>
              {product.farmer_speciality && (
                <div style={{ marginBottom:8 }}>
                  <div style={{ fontSize:11, color:'#888', marginBottom:2 }}>SPECIALITY</div>
                  <div style={{ fontWeight:600, color:'#2e7d32', fontSize:14 }}>
                    🌿 {product.farmer_speciality}
                  </div>
                </div>
              )}
              <div style={{ fontSize:11, color:'#888', marginBottom:2 }}>FROM</div>
              <div style={{ fontWeight:600, fontSize:14 }}>
                📍 {product.farmer_village}, {product.district}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Similar Products */}
      {similar.length > 0 && (
        <div style={{ marginBottom:32 }}>
          <h3 style={{ marginBottom:16, color:'#1b5e20' }}>
            🛒 Similar Products You May Like
          </h3>
          <div className="product-grid">
            {similar.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}

      {/* Reviews */}
      <div>
        <h3 style={{ marginBottom:16, color:'#1b5e20' }}>⭐ Customer Reviews</h3>
        {reviews.length === 0 && (
          <p style={{ color:'#aaa', marginBottom:16 }}>No reviews yet. Be the first!</p>
        )}
        {reviews.map(r => (
          <div key={r.id} style={{ background:'white', padding:16, borderRadius:10,
            marginBottom:10, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
              <strong>{r.username}</strong>
              <span style={{ color:'#f9a825' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span>
            </div>
            <p style={{ color:'#555', margin:0, fontSize:14 }}>{r.comment}</p>
          </div>
        ))}

        <div style={{ background:'white', padding:20, borderRadius:12, marginTop:16 }}>
          <h4 style={{ marginBottom:12, color:'#1b5e20' }}>Write a Review</h4>
          <div style={{ marginBottom:10 }}>
            <span style={{ fontSize:14, marginRight:8 }}>Rating:</span>
            {[1,2,3,4,5].map(s => (
              <span key={s} onClick={() => setRating(s)}
                style={{ cursor:'pointer', fontSize:28,
                  color: s <= rating ? '#f9a825' : '#ddd' }}>★</span>
            ))}
          </div>
          <textarea rows={3} value={comment} onChange={e => setComment(e.target.value)}
            placeholder="Share your experience with this product..."
            style={{ width:'100%', padding:10, border:'1.5px solid #ddd',
              borderRadius:8, marginBottom:10, resize:'vertical' }} />
          <button className="btn btn-green btn-sm" onClick={submitReview}>
            Submit Review
          </button>
        </div>
      </div>
    </div>
  );
}