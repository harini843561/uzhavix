import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const { user } = useAuth();

  const fetchCart = async () => {
    if (!user) return;
    try {
      const res = await API.get('/orders/cart/');
      setCart(res.data);
    } catch (e) {}
  };

  useEffect(() => { fetchCart(); }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    await API.post('/orders/cart/', { product: productId, quantity });
    fetchCart();
  };

  const removeFromCart = async (itemId) => {
    await API.delete('/orders/cart/', { data: { item_id: itemId } });
    fetchCart();
  };

  const cartCount = cart?.items?.length || 0;

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, fetchCart, cartCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
