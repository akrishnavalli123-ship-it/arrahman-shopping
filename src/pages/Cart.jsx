import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { db } from '../lib/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Cart() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, cartCount, loading, updateQuantity, removeFromCart, clearCart, getCartTotal, showToast } = useCart();
  const [placingOrder, setPlacingOrder] = useState(false);

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) return;

    if (!user) {
      showToast('Please sign in to complete your order! 🔐', 'warning');
      navigate('/login', { state: { from: { pathname: '/cart' } } });
      return;
    }

    setPlacingOrder(true);
    try {
      const orderItems = cartItems.map(item => ({
        product_id: item.product_id,
        name: item.products?.name || 'Unknown',
        price: item.products?.price || 0,
        quantity: item.quantity,
        image_url: item.products?.image_url || null,
      }));

      const total = getCartTotal();

      const ordersColl = collection(db, 'orders');
      const orderRef = doc(ordersColl); // Auto ID

      const orderPayload = {
        id: orderRef.id,
        user_id: user.uid,
        items: orderItems,
        total: total,
        status: 'placed',
        created_at: new Date().toISOString()
      };

      await setDoc(orderRef, orderPayload);
      await clearCart();
      
      navigate(`/order-success/${orderRef.id}`);
    } catch (err) {
      console.error('Error placing order:', err);
      showToast('Failed to place order. Please try again.', 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return <div className="page-content"><LoadingSpinner fullPage /></div>;
  }

  return (
    <>
      <style>{`
        .cart-view {
          padding-top: calc(var(--header-height) + 16px);
          min-height: 100vh;
        }
        .cart-header-glass {
          background: rgba(255, 255, 255, 0.65);
          backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-xl);
          padding: 28px 36px;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 15px 35px rgba(0,0,0,0.03), inset 0 1.5px 2px rgba(255, 255, 255, 1);
        }
        .cart-title {
          font-size: 1.8rem;
          font-weight: 800;
          color: var(--color-text);
          letter-spacing: -0.03em;
        }
        .cart-grid-layout {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 32px;
          align-items: start;
        }
        .cart-items-stack {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .cart-item-glass {
          background: rgba(255, 255, 255, 0.68);
          backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-lg);
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 20px;
          box-shadow: 0 10px 25px rgba(18, 50, 30, 0.05), inset 0 1px 1.5px rgba(255, 255, 255, 1);
          transition: all 0.25s ease;
        }
        .cart-item-glass:hover {
          background: rgba(255, 255, 255, 0.88);
          transform: translateY(-2px);
          box-shadow: 0 15px 35px rgba(18, 50, 30, 0.1);
        }
        .cart-item-lens-img {
          width: 84px; height: 84px;
          border-radius: var(--radius-md);
          background: linear-gradient(135deg, rgba(255,255,255,0.8), rgba(240,246,242,0.5));
          border: 1px solid rgba(255, 255, 255, 0.9);
          overflow: hidden;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .cart-item-lens-img img {
          width: 100%; height: 100%;
          object-fit: cover;
        }
        .cart-item-details {
          flex: 1;
        }
        .cart-item-name {
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 1.05rem;
          color: var(--color-text);
          margin-bottom: 4px;
        }
        .cart-item-unit-price {
          font-size: 0.88rem;
          color: var(--color-text-secondary);
          margin-bottom: 12px;
        }
        .cart-item-actions {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .cart-summary-glass {
          background: rgba(255, 255, 255, 0.75);
          backdrop-filter: var(--glass-blur-heavy);
          border: 1.5px solid rgba(255, 255, 255, 0.95);
          border-radius: var(--radius-xl);
          padding: 32px;
          box-shadow: 0 25px 60px -10px rgba(16, 117, 56, 0.15), inset 0 2px 2px rgba(255, 255, 255, 1);
          position: sticky;
          top: calc(var(--header-height) + 32px);
        }
        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          font-size: 0.95rem;
          color: var(--color-text-secondary);
        }
        .summary-total {
          display: flex;
          justify-content: space-between;
          padding: 18px 0;
          border-top: 1px solid rgba(16, 117, 56, 0.15);
          margin-top: 12px;
          font-family: var(--font-heading);
          font-weight: 800;
          font-size: 1.4rem;
          color: var(--color-text);
        }
        .btn-remove-glass {
          background: none;
          color: var(--color-danger);
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: var(--radius-sm);
          transition: background 0.15s;
        }
        .btn-remove-glass:hover {
          background: rgba(220, 38, 38, 0.08);
        }

        @media (max-width: 900px) {
          .cart-grid-layout { grid-template-columns: 1fr; }
          .cart-summary-glass { position: static; }
        }
      `}</style>

      <div className="cart-view">
        <div className="container">
          <div className="cart-header-glass">
            <div>
              <h1 className="cart-title">🛒 Your Shopping Cart</h1>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>
                {cartCount} item{cartCount !== 1 ? 's' : ''} in your cart
              </p>
            </div>
            {cartItems.length > 0 && (
              <span className="badge badge-success">✓ Ready for Checkout</span>
            )}
          </div>

          {cartItems.length > 0 ? (
            <div className="cart-grid-layout">
              <div className="cart-items-stack">
                {cartItems.map((item) => {
                  const product = item.products;
                  const subtotal = (product?.price || 0) * item.quantity;

                  return (
                    <div key={item.product_id} className="cart-item-glass">
                      <div className="cart-item-lens-img">
                        {product?.image_url ? (
                          <img src={product.image_url} alt="" />
                        ) : (
                          <span style={{ fontSize: '2rem' }}>📦</span>
                        )}
                      </div>

                      <div className="cart-item-details">
                        <Link to={`/product/${item.product_id}`} className="cart-item-name">
                          {product?.name || 'Product'}
                        </Link>
                        <div className="cart-item-unit-price">
                          ₹{Number(product?.price || 0).toFixed(2)} each
                        </div>
                        <div className="cart-item-actions">
                          <div className="qty-pill-controls" style={{ transform: 'scale(0.9)', transformOrigin: 'left center' }}>
                            <button
                              className="qty-glass-btn"
                              onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                            >
                              −
                            </button>
                            <span className="qty-value-label">{item.quantity}</span>
                            <button
                              className="qty-glass-btn"
                              onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                          <button className="btn-remove-glass" onClick={() => removeFromCart(item.product_id)}>
                            🗑️ Remove
                          </button>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>Subtotal</div>
                        <div className="price" style={{ fontSize: '1.25rem' }}>₹{subtotal.toFixed(2)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="cart-summary-glass">
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '20px' }}>Order Summary</h3>
                <div className="summary-row">
                  <span>Items Total ({cartCount})</span>
                  <span style={{ fontWeight: 700, color: 'var(--color-text)' }}>₹{getCartTotal().toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Estimated Delivery</span>
                  <span className="badge badge-success">FREE</span>
                </div>
                <div className="summary-total">
                  <span>Grand Total</span>
                  <span className="price">₹{getCartTotal().toFixed(2)}</span>
                </div>

                <button
                  className="btn btn-primary btn-lg btn-block"
                  onClick={handlePlaceOrder}
                  disabled={placingOrder}
                  style={{ marginTop: '16px' }}
                >
                  {placingOrder ? 'Processing...' : '⚡ Place Store Order'}
                </button>

                <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '14px', fontWeight: 500 }}>
                  🔒 Secure Order · Pay in Store or on Delivery
                </p>
              </div>
            </div>
          ) : (
            <div className="glass-panel empty-state">
              <span className="empty-state-icon">🛒</span>
              <h3>Your cart is empty</h3>
              <p>Add some fresh products from our catalog to get started.</p>
              <Link to="/" className="btn btn-primary" style={{ marginTop: '20px' }}>
                🛍️ Browse Catalog
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
