import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  if (!user) return null;

  return (
    <div className="page" style={{ maxWidth:500 }}>
      <div className="page-title">My Account</div>
      <div className="card" style={{ padding:24, marginBottom:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:20 }}>
          <div style={{ width:64, height:64, borderRadius:'50%', background:'#e8f5e9',
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:28 }}>
            {user.role === 'farmer' ? '🧑‍🌾' : '🛒'}
          </div>
          <div>
            <h3 style={{ color:'#1b5e20' }}>{user.username}</h3>
            <span className="tag" style={{ background:'#e8f5e9', color:'#2e7d32' }}>
              {user.role.toUpperCase()}
            </span>
          </div>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:10, fontSize:14 }}>
          <div>📱 <strong>Mobile:</strong> {user.mobile || 'Not set'}</div>
          <div>📧 <strong>Email:</strong> {user.email || 'Not set'}</div>
          <div>🏛️ <strong>District:</strong> {user.district}</div>
          {user.role === 'farmer' && <div>🏘️ <strong>Village:</strong> {user.village}</div>}
        </div>
      </div>

      <div className="card" style={{ overflow:'hidden' }}>
        {user.role === 'customer' && <>
          <div style={{ padding:'14px 20px', borderBottom:'1px solid #eee', cursor:'pointer', display:'flex', justifyContent:'space-between' }}
            onClick={() => navigate('/orders')}>
            <span>📦 My Orders</span><span>›</span>
          </div>
          <div style={{ padding:'14px 20px', borderBottom:'1px solid #eee', cursor:'pointer', display:'flex', justifyContent:'space-between' }}
            onClick={() => navigate('/wishlist')}>
            <span>❤️ Wishlist</span><span>›</span>
          </div>
          <div style={{ padding:'14px 20px', borderBottom:'1px solid #eee', cursor:'pointer', display:'flex', justifyContent:'space-between' }}
            onClick={() => navigate('/cart')}>
            <span>🛒 Cart</span><span>›</span>
          </div>
        </>}
        {user.role === 'farmer' && <>
          <div style={{ padding:'14px 20px', borderBottom:'1px solid #eee', cursor:'pointer', display:'flex', justifyContent:'space-between' }}
            onClick={() => navigate('/farmer/dashboard')}>
            <span>🌾 My Products</span><span>›</span>
          </div>
          <div style={{ padding:'14px 20px', borderBottom:'1px solid #eee', cursor:'pointer', display:'flex', justifyContent:'space-between' }}
            onClick={() => navigate('/farmer/orders')}>
            <span>📦 Customer Orders</span><span>›</span>
          </div>
        </>}
        <div style={{ padding:'14px 20px', cursor:'pointer', color:'#c62828', display:'flex', justifyContent:'space-between' }}
          onClick={handleLogout}>
          <span>🚪 Logout</span><span>›</span>
        </div>
      </div>
    </div>
  );
}
