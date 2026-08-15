import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch
} from 'firebase/firestore';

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

  // Fetch cart items from Firestore or LocalStorage
  const fetchCart = useCallback(async () => {
    if (!user) {
      const guestItems = getGuestCart();
      setCartItems(guestItems);
      return;
    }

    setLoading(true);
    try {
      const guestItems = getGuestCart();
      const cartCollRef = collection(db, 'profiles', user.uid, 'cart');

      // Merge guest cart items into Firestore if they exist
      if (guestItems.length > 0) {
        for (const gItem of guestItems) {
          const itemDocRef = doc(cartCollRef, gItem.product_id);
          const existingSnap = await getDoc(itemDocRef);
          
          let newQty = gItem.quantity;
          if (existingSnap.exists()) {
            newQty += existingSnap.data().quantity || 0;
          }
          
          await setDoc(itemDocRef, { quantity: newQty });
        }
        localStorage.removeItem('ar_guest_cart');
      }

      // Fetch from Firestore
      const qSnap = await getDocs(cartCollRef);
      const items = [];

      for (const docSnap of qSnap.docs) {
        const productId = docSnap.id;
        const cartQty = docSnap.data().quantity;

        // Fetch corresponding product details
        const prodSnap = await getDoc(doc(db, 'products', productId));
        const product = prodSnap.exists() ? { id: productId, ...prodSnap.data() } : null;

        items.push({
          product_id: productId,
          quantity: cartQty,
          products: product,
        });
      }

      setCartItems(items);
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
          const prodSnap = await getDoc(doc(db, 'products', productId));
          productData = prodSnap.exists() ? { id: productId, ...prodSnap.data() } : null;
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

      // Logged in user: sync with Firestore
      const itemDocRef = doc(db, 'profiles', user.uid, 'cart', productId);
      const existingSnap = await getDoc(itemDocRef);
      
      let newQty = quantity;
      if (existingSnap.exists()) {
        newQty += existingSnap.data().quantity || 0;
      }

      await setDoc(itemDocRef, { quantity: newQty });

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
      const itemDocRef = doc(db, 'profiles', user.uid, 'cart', productId);
      await setDoc(itemDocRef, { quantity });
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
      const itemDocRef = doc(db, 'profiles', user.uid, 'cart', productId);
      await deleteDoc(itemDocRef);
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
      const cartCollRef = collection(db, 'profiles', user.uid, 'cart');
      const qSnap = await getDocs(cartCollRef);
      
      const batch = writeBatch(db);
      qSnap.docs.forEach((docSnap) => {
        batch.delete(docSnap.ref);
      });
      await batch.commit();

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
