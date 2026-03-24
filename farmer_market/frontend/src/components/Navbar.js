import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="navbar">
      <Link to={user ? '/home' : '/'} className="logo">🌿 Farmer Market</Link>
      <div className="nav-links">
        {user ? (
          <>
            {user.role === 'farmer' ? (
              <>
                <Link to="/farmer/dashboard">Dashboard</Link>
                <Link to="/farmer/orders">Orders</Link>
              </>
            ) : (
              <>
                <Link to="/home">Home</Link>
                <Link to="/cart">Cart <span className="cart-badge">{cartCount}</span></Link>
                <Link to="/orders">My Orders</Link>
                <Link to="/wishlist">Wishlist</Link>
              </>
            )}
            <Link to="/account">Account</Link>
            <button className="btn btn-outline btn-sm" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register"><button className="btn btn-green btn-sm">Register</button></Link>
          </>
        )}
      </div>
    </nav>
  );
}
