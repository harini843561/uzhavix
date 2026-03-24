import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { cart, fetchCart } = useCart();
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState('cod');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) { resolve(true); return; }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleRazorpayPayment = async () => {
    if (!address.trim()) { alert('Please enter delivery address'); return; }
    setLoading(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) { alert('Failed to load Razorpay. Check internet.'); setLoading(false); return; }

      // Step 1: Create order on backend
      const res = await API.post('/orders/payment/create/');
      const { razorpay_order_id, amount, key } = res.data;

      // Step 2: Open Razorpay payment popup
      const options = {
        key: key,
        amount: amount,
        currency: 'INR',
        name: 'Uzhaavix',
        description: 'Fresh Farm Produce',
        order_id: razorpay_order_id,
        handler: async function(response) {
          // Step 3: Verify payment on backend
          try {
            await API.post('/orders/payment/verify/', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              address: address,
              payment_method: 'razorpay',
            });
            await fetchCart();
            setSuccess(true);
            setTimeout(() => navigate('/orders'), 2500);
          } catch (e) {
            alert('Payment verification failed. Contact support.');
          }
        },
        prefill: { name: '', email: '', contact: '' },
        theme: { color: '#2e7d32' },
        modal: {
          ondismiss: () => setLoading(false)
        }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
      setLoading(false);
    } catch (e) {
      alert('Could not initiate payment: ' + (e.response?.data?.error || e.message));
      setLoading(false);
    }
  };

  const handleCOD = async () => {
    if (!address.trim()) { alert('Please enter delivery address'); return; }
    setLoading(true);
    try {
      await API.post('/orders/', { address, payment_method: 'cod' });
      await fetchCart();
      setSuccess(true);
      setTimeout(() => navigate('/orders'), 2500);
    } catch { alert('Failed to place order'); setLoading(false); }
  };

  const placeOrder = () => {
    if (payment === 'cod') handleCOD();
    else handleRazorpayPayment();
  };

  if (success) return (
    <div className="page" style={{ textAlign:'center', paddingTop:80 }}>
      <div style={{ fontSize:80 }}>✅</div>
      <h2 style={{ color:'#2e7d32', marginTop:20 }}>Order Placed Successfully!</h2>
      <p style={{ color:'#666', marginTop:8 }}>Redirecting to your orders...</p>
    </div>
  );

  return (
    <div className="page" style={{ maxWidth:620 }}>
      <div className="page-title">Checkout</div>

      <div className="card" style={{ padding:24, marginBottom:16 }}>
        <h3 style={{ marginBottom:14, color:'#1b5e20' }}>Order Summary</h3>
        {cart?.items?.map(item => (
          <div key={item.id} style={{ display:'flex', justifyContent:'space-between',
            padding:'8px 0', borderBottom:'1px solid #f0f0f0', fontSize:14 }}>
            <span>{item.product_detail?.name} × {item.quantity} kg</span>
            <strong>₹{item.total_price}</strong>
          </div>
        ))}
        <div style={{ display:'flex', justifyContent:'space-between', padding:'14px 0 0',
          fontSize:20, fontWeight:800 }}>
          <span>Total</span>
          <span style={{ color:'#2e7d32' }}>₹{cart?.cart_total}</span>
        </div>
      </div>

      <div className="card" style={{ padding:24 }}>
        <div className="form-group">
          <label>📍 Delivery Address</label>
          <textarea rows={3} value={address} onChange={e => setAddress(e.target.value)}
            placeholder="Door no, Street, Village, District, Pincode..."
            style={{ width:'100%', padding:10, border:'1.5px solid #ddd',
              borderRadius:8, resize:'vertical' }} />
        </div>

        <div className="form-group" style={{ marginTop:16 }}>
          <label>💳 Payment Method</label>
          <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:8 }}>

            <label style={{ display:'flex', alignItems:'center', gap:12, padding:14,
              border:`2px solid ${payment==='cod'?'#2e7d32':'#eee'}`,
              borderRadius:10, cursor:'pointer',
              background: payment==='cod' ? '#f1f8e9' : 'white' }}>
              <input type="radio" value="cod" checked={payment==='cod'}
                onChange={() => setPayment('cod')} />
              <div>
                <div style={{ fontWeight:600 }}>💵 Cash on Delivery</div>
                <div style={{ fontSize:12, color:'#888' }}>Pay when your order arrives</div>
              </div>
            </label>

            <label style={{ display:'flex', alignItems:'center', gap:12, padding:14,
              border:`2px solid ${payment==='razorpay'?'#2e7d32':'#eee'}`,
              borderRadius:10, cursor:'pointer',
              background: payment==='razorpay' ? '#f1f8e9' : 'white' }}>
              <input type="radio" value="razorpay" checked={payment==='razorpay'}
                onChange={() => setPayment('razorpay')} />
              <div>
                <div style={{ fontWeight:600 }}>📱 UPI / GPay / PhonePe / Card</div>
                <div style={{ fontSize:12, color:'#888' }}>
                  Secure payment via Razorpay — supports all UPI apps
                </div>
                <div style={{ display:'flex', gap:6, marginTop:4 }}>
                  {['GPay','PhonePe','Paytm','Card'].map(p => (
                    <span key={p} style={{ background:'#e8f5e9', color:'#2e7d32',
                      fontSize:11, padding:'2px 8px', borderRadius:4, fontWeight:500 }}>
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </label>
          </div>
        </div>

        <button className="btn btn-green btn-full" style={{ marginTop:20, padding:'14px',
          fontSize:16, fontWeight:700 }}
          onClick={placeOrder} disabled={loading}>
          {loading ? 'Processing...' : payment === 'cod' ? '✅ Place Order (COD)' : '💳 Pay Now'}
        </button>
      </div>
    </div>
  );
}