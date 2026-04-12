import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchCart = useCallback(async () => {
    if (!user) { setCartItems([]); return; }
    try {
      setLoading(true);
      const res = await cartAPI.get();
      setCartItems(res.data.items);
      setCartTotal(res.data.total);
    } catch { setCartItems([]); }
    finally { setLoading(false); }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (product_id, quantity = 1) => {
    await cartAPI.add({ product_id, quantity });
    fetchCart();
  };

  const updateQty = async (id, quantity) => {
    await cartAPI.update(id, quantity);
    fetchCart();
  };

  const removeItem = async (id) => {
    await cartAPI.remove(id);
    fetchCart();
  };

  const clearCart = async () => {
    await cartAPI.clear();
    setCartItems([]);
    setCartTotal(0);
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, cartTotal, cartCount, loading, addToCart, updateQty, removeItem, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}
