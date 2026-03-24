import React, { useEffect, useState } from 'react';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Grains', 'Dairy'];
const DISTRICTS = ['Chennai','Coimbatore','Madurai','Tiruchirappalli','Salem',
  'Tirunelveli','Vellore','Erode','Tiruppur','Dindigul'];

export default function Home() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [stories, setStories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  // District switcher — starts with user's district but can change
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [showDistrictPicker, setShowDistrictPicker] = useState(false);

  useEffect(() => {
    if (user?.district && !selectedDistrict) {
      setSelectedDistrict(user.district);
    }
  }, [user]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedDistrict) params.append('district', selectedDistrict);
    if (category !== 'All') params.append('category', category);
    if (search) params.append('search', search);
    API.get(`/products/?${params}`).then(res => {
      setProducts(res.data);
      setLoading(false);
    });
  }, [selectedDistrict, category, search]);

  useEffect(() => {
    if (selectedDistrict) {
      API.get(`/users/farmer-stories/?district=${selectedDistrict}`)
        .then(res => setStories(res.data))
        .catch(() => {});
    }
  }, [selectedDistrict]);

  return (
    <div className="page">
      {/* Search bar */}
      <div className="search-bar">
        <input placeholder="Search vegetables, fruits, grains..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* District switcher */}
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14, flexWrap:'wrap' }}>
        <span style={{ fontSize:14, color:'#555' }}>📍 Showing products from:</span>
        <div style={{ position:'relative' }}>
          <button onClick={() => setShowDistrictPicker(!showDistrictPicker)}
            style={{ background:'#e8f5e9', border:'1.5px solid #2e7d32', color:'#1b5e20',
              padding:'6px 14px', borderRadius:20, cursor:'pointer', fontWeight:600, fontSize:14 }}>
            {selectedDistrict || 'All Districts'} ▾
          </button>
          {showDistrictPicker && (
            <div style={{ position:'absolute', top:36, left:0, background:'white',
              border:'1px solid #ddd', borderRadius:10, boxShadow:'0 8px 24px rgba(0,0,0,0.12)',
              zIndex:100, minWidth:180, padding:8 }}>
              <div style={{ padding:'6px 12px', cursor:'pointer', fontSize:13,
                color:'#2e7d32', fontWeight:600 }}
                onClick={() => { setSelectedDistrict(''); setShowDistrictPicker(false); }}>
                All Districts
              </div>
              {DISTRICTS.map(d => (
                <div key={d} style={{ padding:'6px 12px', cursor:'pointer', fontSize:13,
                  background: d === selectedDistrict ? '#e8f5e9' : 'white',
                  color: d === selectedDistrict ? '#1b5e20' : '#333',
                  borderRadius:6 }}
                  onClick={() => { setSelectedDistrict(d); setShowDistrictPicker(false); }}>
                  {d}
                </div>
              ))}
            </div>
          )}
        </div>
        {selectedDistrict !== user?.district && user?.district && (
          <span style={{ fontSize:12, color:'#888', cursor:'pointer', textDecoration:'underline' }}
            onClick={() => setSelectedDistrict(user.district)}>
            Back to my district ({user.district})
          </span>
        )}
      </div>

      {/* Category pills */}
      <div className="categories">
        {CATEGORIES.map(c => (
          <div key={c} className={`cat-pill ${category === c ? 'active' : ''}`}
            onClick={() => setCategory(c)}>{c}</div>
        ))}
      </div>

      {/* Products */}
      <div className="page-title">
        Fresh from {selectedDistrict || 'all districts'} 🌾
      </div>

      {loading ? <p>Loading...</p> : (
        products.length === 0
          ? <div style={{ textAlign:'center', padding:'40px 0' }}>
              <div style={{ fontSize:48 }}>🌱</div>
              <p style={{ color:'#888', marginTop:12 }}>No products found.</p>
              <button style={{ marginTop:12, background:'#2e7d32', color:'white',
                border:'none', padding:'8px 20px', borderRadius:8, cursor:'pointer' }}
                onClick={() => { setSelectedDistrict(''); setCategory('All'); setSearch(''); }}>
                Show all products
              </button>
            </div>
          : <div className="product-grid">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
      )}

      {/* Farmer Stories Section */}
      {stories.length > 0 && (
        <div style={{ marginTop: 40 }}>
          <h2 style={{ fontSize:20, fontWeight:700, color:'#1b5e20', marginBottom:16 }}>
            🧑‍🌾 Farmer Stories from {selectedDistrict}
          </h2>
          <div style={{ display:'flex', gap:16, overflowX:'auto', paddingBottom:8 }}>
            {stories.map(farmer => (
              <div key={farmer.id} style={{ background:'white', borderRadius:14,
                padding:20, minWidth:260, maxWidth:280, flexShrink:0,
                boxShadow:'0 2px 12px rgba(0,0,0,0.08)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
                  <div style={{ width:48, height:48, borderRadius:'50%',
                    background:'#e8f5e9', display:'flex', alignItems:'center',
                    justifyContent:'center', fontSize:24, flexShrink:0 }}>
                    {farmer.profile_photo ? (
                      <img src={farmer.profile_photo} alt="" style={{ width:'100%',
                        height:'100%', borderRadius:'50%', objectFit:'cover' }} />
                    ) : '🧑‍🌾'}
                  </div>
                  <div>
                    <div style={{ fontWeight:700, fontSize:15 }}>{farmer.username}</div>
                    <div style={{ fontSize:12, color:'#888' }}>
                      {farmer.village} · Since {farmer.farming_since || 'N/A'}
                    </div>
                  </div>
                </div>
                {farmer.speciality && (
                  <div style={{ background:'#f1f8e9', borderRadius:6, padding:'4px 10px',
                    fontSize:12, color:'#2e7d32', fontWeight:500, marginBottom:10,
                    display:'inline-block' }}>
                    🌿 {farmer.speciality}
                  </div>
                )}
                <p style={{ fontSize:13, color:'#555', lineHeight:1.6,
                  display:'-webkit-box', WebkitLineClamp:3,
                  WebkitBoxOrient:'vertical', overflow:'hidden' }}>
                  {farmer.story}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}