import React, { useEffect, useState } from 'react';
import API from '../api/axios';

const TABS = ['products', 'story'];

export default function FarmerDashboard() {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name:'', description:'', price_per_kg:'', quantity_kg:'', category:'' });
  const [image, setImage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState('');
  const [story, setStory] = useState({ story:'', farming_since:'', speciality:'' });
  const [storyMsg, setStoryMsg] = useState('');

  const fetchProducts = () => API.get('/products/my/').then(r => setProducts(r.data));

  useEffect(() => {
    fetchProducts();
    API.get('/products/categories/').then(r => setCategories(r.data));
    API.get('/users/profile/').then(r => {
      setStory({
        story: r.data.story || '',
        farming_since: r.data.farming_since || '',
        speciality: r.data.speciality || '',
      });
    });
  }, []);

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    if (image) data.append('image', image);
    try {
      await API.post('/products/', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMsg('Product added successfully!');
      setShowForm(false);
      setForm({ name:'', description:'', price_per_kg:'', quantity_kg:'', category:'' });
      setImage(null);
      fetchProducts();
      setTimeout(() => setMsg(''), 3000);
    } catch (e) {
      setMsg('Failed to add product: ' + JSON.stringify(e.response?.data || ''));
    }
  };

  const deleteProduct = async (id) => {
    if (window.confirm('Delete this product?')) {
      await API.delete(`/products/${id}/`);
      fetchProducts();
    }
  };

  const saveStory = async () => {
    try {
      await API.patch('/users/story/', story);
      setStoryMsg('Story saved successfully!');
      setTimeout(() => setStoryMsg(''), 3000);
    } catch {
      setStoryMsg('Failed to save story.');
    }
  };

  return (
    <div className="page">
      {/* Tab switcher */}
      <div style={{ display:'flex', gap:8, marginBottom:24 }}>
        {[['products','🌾 My Products'], ['story','📖 My Story']].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            style={{ padding:'8px 20px', borderRadius:8, border:'none', cursor:'pointer',
              fontWeight:600, fontSize:14,
              background: tab === key ? '#2e7d32' : '#e8f5e9',
              color: tab === key ? 'white' : '#2e7d32' }}>
            {label}
          </button>
        ))}
      </div>

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <div className="page-title" style={{ margin:0 }}>My Products</div>
            <button className="btn btn-green" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Add Product'}
            </button>
          </div>

          {msg && <div className="alert alert-success">{msg}</div>}

          {showForm && (
            <div className="card" style={{ padding:24, marginBottom:24 }}>
              <h3 style={{ marginBottom:16, color:'#1b5e20' }}>Add New Product</h3>
              <form onSubmit={submit}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                  <div className="form-group">
                    <label>Product Name</label>
                    <input name="name" value={form.name} onChange={handle} required placeholder="e.g. Fresh Tomatoes" />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <select name="category" value={form.category} onChange={handle}>
                      <option value="">Select category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Price per kg (₹)</label>
                    <input name="price_per_kg" type="number" step="0.01"
                      value={form.price_per_kg} onChange={handle} required placeholder="30" />
                  </div>
                  <div className="form-group">
                    <label>Available Quantity (kg)</label>
                    <input name="quantity_kg" type="number" step="0.5"
                      value={form.quantity_kg} onChange={handle} required placeholder="100" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea name="description" rows={2} value={form.description} onChange={handle}
                    placeholder="Describe your product — freshness, how it's grown..."
                    style={{ width:'100%', padding:10, border:'1.5px solid #ddd', borderRadius:8 }} />
                </div>
                <div className="form-group">
                  <label>Product Image</label>
                  <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} />
                  {image && <div style={{ fontSize:12, color:'#2e7d32', marginTop:4 }}>✓ {image.name}</div>}
                </div>
                <button type="submit" className="btn btn-green">Add Product</button>
              </form>
            </div>
          )}

          <div className="product-grid">
            {products.map(p => (
              <div key={p.id} className="card product-card">
                <img src={p.image || 'https://placehold.co/220x180?text=No+Image'}
                  alt={p.name}
                  onError={e => { e.target.src = 'https://placehold.co/220x180?text=No+Image'; }} />
                <div className="info">
                  <div className="name">{p.name}</div>
                  <div className="price">₹{p.price_per_kg}/kg</div>
                  <div style={{ fontSize:13, color:'#888' }}>Stock: {p.quantity_kg} kg</div>
                  <div style={{ fontSize:12, color:'#aaa' }}>{p.category_name}</div>
                  <div style={{ marginTop:8 }}>
                    <button className="btn btn-red btn-sm" onClick={() => deleteProduct(p.id)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {products.length === 0 && !showForm && (
            <div style={{ textAlign:'center', padding:'40px 0', color:'#aaa' }}>
              <div style={{ fontSize:48 }}>🌱</div>
              <p style={{ marginTop:12 }}>No products yet. Click "Add Product" to get started!</p>
            </div>
          )}
        </>
      )}

      {/* STORY TAB */}
      {tab === 'story' && (
        <div style={{ maxWidth:640 }}>
          <div className="page-title">Your Farmer Story</div>
          <p style={{ color:'#666', marginBottom:20, fontSize:14 }}>
            Share your farming journey with customers. A good story builds trust and helps sell more!
          </p>

          {storyMsg && <div className="alert alert-success">{storyMsg}</div>}

          <div className="card" style={{ padding:24 }}>
            <div className="form-group">
              <label>🌾 Your Story / Farming Journey</label>
              <textarea rows={6} value={story.story}
                onChange={e => setStory({ ...story, story: e.target.value })}
                placeholder="Tell customers about yourself... How did you start farming? What do you grow? What makes your produce special?"
                style={{ width:'100%', padding:12, border:'1.5px solid #ddd', borderRadius:8, resize:'vertical' }} />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div className="form-group">
                <label>📅 Farming Since (Year)</label>
                <input type="number" value={story.farming_since}
                  onChange={e => setStory({ ...story, farming_since: e.target.value })}
                  placeholder="e.g. 1995" min="1900" max="2024"
                  style={{ width:'100%', padding:10, border:'1.5px solid #ddd', borderRadius:8 }} />
              </div>
              <div className="form-group">
                <label>🌿 Speciality</label>
                <input value={story.speciality}
                  onChange={e => setStory({ ...story, speciality: e.target.value })}
                  placeholder="e.g. Organic vegetables, Rice farming"
                  style={{ width:'100%', padding:10, border:'1.5px solid #ddd', borderRadius:8 }} />
              </div>
            </div>

            {/* Preview */}
            {story.story && (
              <div style={{ background:'#f1f8e9', borderRadius:10, padding:16, marginTop:16 }}>
                <div style={{ fontSize:12, color:'#888', marginBottom:8, fontWeight:600 }}>PREVIEW — How customers will see it:</div>
                <p style={{ fontSize:14, color:'#444', lineHeight:1.7, margin:0 }}>{story.story}</p>
                {story.speciality && (
                  <div style={{ marginTop:10, background:'white', display:'inline-block',
                    padding:'4px 12px', borderRadius:20, fontSize:13, color:'#2e7d32', fontWeight:600 }}>
                    🌿 {story.speciality}
                  </div>
                )}
              </div>
            )}

            <button className="btn btn-green" style={{ marginTop:20 }} onClick={saveStory}>
              Save Story
            </button>
          </div>
        </div>
      )}
    </div>
  );
}