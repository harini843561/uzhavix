import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 40%, #388e3c 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px', position: 'relative', overflow: 'hidden'
    }}>
      {/* Background decorative circles */}
      <div style={{ position:'absolute', top:-80, right:-80, width:300, height:300,
        borderRadius:'50%', background:'rgba(255,255,255,0.05)' }} />
      <div style={{ position:'absolute', bottom:-100, left:-60, width:400, height:400,
        borderRadius:'50%', background:'rgba(255,255,255,0.04)' }} />

      {/* Logo and title */}
      <div style={{ textAlign:'center', marginBottom: 48, zIndex:1 }}>
        <div style={{ fontSize: 64, marginBottom: 8 }}>🌾</div>
        <h1 style={{ fontSize: 48, fontWeight: 900, color: 'white',
          letterSpacing: '-1px', marginBottom: 8 }}>
          Uzhaavix
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 18, maxWidth: 420,
          lineHeight: 1.5, margin: '0 auto' }}>
          Fresh produce directly from local farmers in your district.
          No middlemen. Fair prices. Fast delivery.
        </p>
        <div style={{ display:'flex', gap:8, justifyContent:'center', marginTop:16,
          flexWrap:'wrap' }}>
          {['🍅 Vegetables','🍎 Fruits','🌾 Grains','🥛 Dairy'].map(tag => (
            <span key={tag} style={{ background:'rgba(255,255,255,0.15)',
              color:'white', padding:'4px 14px', borderRadius:20, fontSize:13 }}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Role cards */}
      <div style={{ display:'flex', gap:24, flexWrap:'wrap',
        justifyContent:'center', zIndex:1, marginBottom: 36 }}>
        <div onClick={() => navigate('/register?role=farmer')} style={{
          background: 'white', borderRadius: 20, padding: '36px 44px',
          textAlign: 'center', cursor: 'pointer', minWidth: 220,
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          transition: 'transform 0.2s',
        }}
          onMouseEnter={e => e.currentTarget.style.transform='translateY(-6px)'}
          onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}
        >
          <div style={{ fontSize: 56, marginBottom: 14 }}>🧑‍🌾</div>
          <h3 style={{ fontSize: 22, color: '#1b5e20', fontWeight: 700, marginBottom: 8 }}>
            I'm a Farmer
          </h3>
          <p style={{ fontSize: 14, color: '#777', lineHeight: 1.5 }}>
            Sell your fresh produce directly to customers in your district
          </p>
          <div style={{ marginTop: 20, background: '#2e7d32', color: 'white',
            padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 600 }}>
            Start Selling →
          </div>
        </div>

        <div onClick={() => navigate('/register?role=customer')} style={{
          background: 'white', borderRadius: 20, padding: '36px 44px',
          textAlign: 'center', cursor: 'pointer', minWidth: 220,
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          transition: 'transform 0.2s',
        }}
          onMouseEnter={e => e.currentTarget.style.transform='translateY(-6px)'}
          onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}
        >
          <div style={{ fontSize: 56, marginBottom: 14 }}>🛒</div>
          <h3 style={{ fontSize: 22, color: '#1b5e20', fontWeight: 700, marginBottom: 8 }}>
            I'm a Customer
          </h3>
          <p style={{ fontSize: 14, color: '#777', lineHeight: 1.5 }}>
            Buy fresh vegetables, fruits and grains from local farmers
          </p>
          <div style={{ marginTop: 20, background: '#2e7d32', color: 'white',
            padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 600 }}>
            Start Shopping →
          </div>
        </div>
      </div>

      <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 15, zIndex:1 }}>
        Already have an account?{' '}
        <span style={{ color: 'white', cursor: 'pointer', fontWeight: 700,
          textDecoration: 'underline' }}
          onClick={() => navigate('/login')}>
          Login here
        </span>
      </p>

      {/* Bottom tagline */}
      <div style={{ position:'absolute', bottom:20, color:'rgba(255,255,255,0.4)',
        fontSize:12, textAlign:'center' }}>
        Connecting farmers and customers across Tamil Nadu
      </div>
    </div>
  );
}