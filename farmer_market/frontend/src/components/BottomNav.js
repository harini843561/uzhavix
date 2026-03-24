import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function BottomNav() {
  const { pathname } = useLocation();
  return (
    <div className="bottom-nav">
      <Link to="/home" className={pathname === '/home' ? 'active' : ''}>🏠<span>Home</span></Link>
      <Link to="/categories" className={pathname === '/categories' ? 'active' : ''}>🛒<span>Categories</span></Link>
      <Link to="/cart" className={pathname === '/cart' ? 'active' : ''}>🛍️<span>Cart</span></Link>
      <Link to="/account" className={pathname === '/account' ? 'active' : ''}>👤<span>Account</span></Link>
    </div>
  );
}
