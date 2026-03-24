import React, { useEffect, useState } from 'react';
import API from '../api/axios';

export default function Orders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    API.get('/orders/').then(r => setOrders(r.data));
  }, []);

  if (orders.length === 0) return (
    <div className="page" style={{ textAlign:'center', paddingTop:60 }}>
      <div style={{ fontSize:64 }}>📦</div>
      <h3 style={{ marginTop:16, color:'#555' }}>No orders yet</h3>
      <p style={{ color:'#aaa', marginTop:8 }}>Place your first order from the home page!</p>
    </div>
  );

  return (
    <div className="page" style={{ maxWidth:700 }}>
      <div className="page-title">My Orders</div>
      {orders.map(order => (
        <div key={order.id} className="card" style={{ padding:20, marginBottom:16 }}>
          <div style={{ display:'flex', justifyContent:'space-between',
            alignItems:'center', marginBottom:12, flexWrap:'wrap', gap:8 }}>
            <strong style={{ fontSize:16 }}>Order #{order.id}</strong>
            <div style={{ display:'flex', gap:8 }}>
              <span className={`tag tag-${order.status}`}>
                {order.status.toUpperCase()}
              </span>
              <span style={{
                padding:'3px 10px', borderRadius:20, fontSize:12, fontWeight:500,
                background: order.payment_status === 'paid' ? '#e8f5e9' : '#fff3e0',
                color: order.payment_status === 'paid' ? '#2e7d32' : '#e65100'
              }}>
                {order.payment_status === 'paid' ? '✓ Paid' : '⏳ ' + order.payment_status}
              </span>
            </div>
          </div>

          {order.items?.map(item => (
            <div key={item.id} style={{ display:'flex', justifyContent:'space-between',
              padding:'6px 0', borderBottom:'1px solid #f5f5f5', fontSize:14 }}>
              <span>{item.product_name} × {item.quantity} kg</span>
              <span>₹{item.price}/kg</span>
            </div>
          ))}

          <div style={{ display:'flex', justifyContent:'space-between',
            marginTop:12, flexWrap:'wrap', gap:8 }}>
            <div>
              <div style={{ fontWeight:700, fontSize:17, color:'#2e7d32' }}>
                Total: ₹{order.total_price}
              </div>
              <div style={{ fontSize:12, color:'#888', marginTop:2 }}>
                {order.payment_method === 'cod' ? '💵 Cash on Delivery' :
                 order.payment_method === 'razorpay' ? '💳 Paid via Razorpay' : order.payment_method}
              </div>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontSize:13, color:'#888' }}>
                {new Date(order.created_at).toLocaleDateString('en-IN', {
                  day:'numeric', month:'short', year:'numeric'
                })}
              </div>
            </div>
          </div>
          <div style={{ fontSize:13, color:'#777', marginTop:8 }}>
            📍 {order.address}
          </div>
        </div>
      ))}
    </div>
  );
}