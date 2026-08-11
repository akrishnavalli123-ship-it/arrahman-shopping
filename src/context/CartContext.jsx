import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Show a toast message
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Helper to load guest cart from localStorage
  const getGuestCart = () => {
    try {
      return JSON.parse(localStorage.getItem('ar_guest_cart') || '[]');
    } catch {
      return [];
    }
  };

  const saveGuestCart = (items) => {
    try {
      localStorage.setItem('ar_guest_cart', JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save guest cart:', e);
    }
  };

  // Fetch cart items from Supabase or LocalStorage
  const fetchCart = useCallback(async () => {
    if (!user) {
      const guestItems = getGuestCart();
      setCartItems(guestItems);
      return;
    }

    setLoading(true);
    try {
      // Check if there are any guest items to merge on login
      const guestItems = getGuestCart();
      if (guestItems.length > 0) {
        for (const gItem of guestItems) {
          const { error } = await supabase
            .from('cart_items')
            .upsert({
              user_id: user.id,
              product_id: gItem.product_id,
              quantity: gItem.quantity,
            });
          if (error) console.error('Error syncing guest item:', error);
        }
        localStorage.removeItem('ar_guest_cart');
      }

      const { data, error } = await supabase
        .from('cart_items')
        .select('*, products(*)')
        .eq('user_id', user.id);

      if (error) throw error;
      setCartItems(data || []);
    } catch (err) {
      console.error('Error fetching cart:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch cart whenever user changes
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Add item to cart
  const addToCart = async (productId, quantity = 1, productFallback = null) => {
    try {
      if (!user) {
        // Guest user: handle locally
        let productData = productFallback;
        if (!productData) {
          const { data } = await supabase.from('products').select('*').eq('id', productId).single();
          productData = data;
        }

        const guestItems = getGuestCart();
        const existingIdx = guestItems.findIndex(i => i.product_id === productId);

        if (existingIdx > -1) {
          guestItems[existingIdx].quantity += quantity;
          if (productData) guestItems[existingIdx].products = productData;
        } else {
          guestItems.push({
            product_id: productId,
            quantity: quantity,
            products: productData,
          });
        }

        saveGuestCart(guestItems);
        setCartItems([...guestItems]);
        showToast('Added to cart! 🛒');
        return true;
      }

      // Logged in user: sync with Supabase
      const existing = cartItems.find(item => item.product_id === productId);

      if (existing) {
        const newQty = existing.quantity + quantity;
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: newQty })
          .eq('user_id', user.id)
          .eq('product_id', productId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('cart_items')
          .insert({ user_id: user.id, product_id: productId, quantity });

        if (error) throw error;
      }

      await fetchCart();
      showToast('Added to cart! 🛒');
      return true;
    } catch (err) {
      console.error('Error adding to cart:', err);
      showToast('Failed to add to cart', 'error');
      return false;
    }
  };

  // Update item quantity
  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      return removeFromCart(productId);
    }

    if (!user) {
      const guestItems = getGuestCart();
      const item = guestItems.find(i => i.product_id === productId);
      if (item) {
        item.quantity = quantity;
        saveGuestCart(guestItems);
        setCartItems([...guestItems]);
      }
      return;
    }

    try {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('user_id', user.id)
        .eq('product_id', productId);

      if (error) throw error;
      await fetchCart();
    } catch (err) {
      console.error('Error updating quantity:', err);
      showToast('Failed to update quantity', 'error');
    }
  };

  // Remove item from cart
  const removeFromCart = async (productId) => {
    if (!user) {
      const guestItems = getGuestCart().filter(i => i.product_id !== productId);
      saveGuestCart(guestItems);
      setCartItems(guestItems);
      showToast('Removed from cart');
      return;
    }

    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId);

      if (error) throw error;
      await fetchCart();
      showToast('Removed from cart');
    } catch (err) {
      console.error('Error removing from cart:', err);
      showToast('Failed to remove item', 'error');
    }
  };

  // Clear entire cart
  const clearCart = async () => {
    if (!user) {
      localStorage.removeItem('ar_guest_cart');
      setCartItems([]);
      return;
    }

    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;
      setCartItems([]);
    } catch (err) {
      console.error('Error clearing cart:', err);
    }
  };

  // Calculate cart total
  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.products?.price || 0;
      return total + (price * item.quantity);
    }, 0);
  };

  // Cart item count
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  const value = {
    cartItems,
    cartCount,
    loading,
    toast,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartTotal,
    fetchCart,
    showToast,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      {/* Global Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
