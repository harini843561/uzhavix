import React, { useEffect, useState } from 'react';
import API from '../api/axios';

export default function FarmerOrders() {
  const [orders, setOrders] = useState([]);

  const fetchOrders = () => API.get('/orders/farmer/').then(r => setOrders(r.data));
  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (id, status) => {
    await API.patch(`/orders/${id}/status/`, { status });
    fetchOrders();
  };

  if (orders.length === 0) return (
    <div className="page" style={{ textAlign:'center', paddingTop:60 }}>
      <div style={{ fontSize:64 }}>📦</div>
      <h3 style={{ marginTop:16, color:'#555' }}>No customer orders yet</h3>
    </div>
  );

  return (
    <div className="page" style={{ maxWidth:800 }}>
      <div className="page-title">Customer Orders</div>
      {orders.map(order => (
        <div key={order.id} className="card" style={{ padding:20, marginBottom:16 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10 }}>
            <strong>Order #{order.id}</strong>
            <span className={`tag tag-${order.status}`}>{order.status.toUpperCase()}</span>
          </div>
          <div style={{ fontSize:13, color:'#666', marginBottom:10 }}>📍 {order.address}</div>
          {order.items?.map(item => (
            <div key={item.id} style={{ fontSize:14, padding:'4px 0', borderBottom:'1px solid #f5f5f5', display:'flex', justifyContent:'space-between' }}>
              <span>{item.product_name} × {item.quantity}kg</span>
              <span>₹{item.price}</span>
            </div>
          ))}
          <div style={{ display:'flex', gap:10, marginTop:14, flexWrap:'wrap' }}>
            {order.status === 'placed' && (
              <button className="btn btn-green btn-sm" onClick={() => updateStatus(order.id, 'shipped')}>
                Mark as Shipped
              </button>
            )}
            {order.status === 'shipped' && (
              <button className="btn btn-green btn-sm" onClick={() => updateStatus(order.id, 'delivered')}>
                Mark as Delivered
              </button>
            )}
            <span style={{ fontSize:13, color:'#888', alignSelf:'center' }}>
              {new Date(order.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
