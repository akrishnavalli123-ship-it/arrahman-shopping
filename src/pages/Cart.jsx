import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { supabase } from '../lib/supabase';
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

    setPlacingOrder(true);
    try {
      // Build order items from cart
      const orderItems = cartItems.map(item => ({
        product_id: item.product_id,
        name: item.products?.name || 'Unknown',
        price: item.products?.price || 0,
        quantity: item.quantity,
        image_url: item.products?.image_url || null,
      }));

      const total = getCartTotal();

      // Create order
      const { data: order, error } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          items: orderItems,
          total: total,
          status: 'placed',
        })
        .select()
        .single();

      if (error) throw error;

      // Clear cart
      await clearCart();

      // Navigate to success page
      navigate(`/order-success/${order.id}`);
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
        .cart-page {
          padding-top: var(--header-height);
          min-height: 100vh;
          background: var(--color-bg);
        }
        .cart-header {
          background: var(--color-bg);
          padding: 40px 0 20px;
        }
        .cart-title {
          font-family: var(--font-heading);
          font-size: 2.5rem;
          font-weight: 800;
          color: var(--color-text);
          letter-spacing: -0.02em;
        }
        .cart-count {
          color: var(--color-text-secondary);
          font-size: 1.05rem;
          margin-top: 8px;
        }
        .cart-layout {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 48px;
          padding: 32px 0 80px;
        }
        .cart-items { display: flex; flex-direction: column; gap: 24px; }
        .cart-item {
          background: var(--color-bg);
          border-radius: var(--radius-lg);
          padding: 24px;
          display: flex;
          gap: 24px;
          border: 1px solid var(--color-border);
          transition: border-color var(--transition-base);
        }
        .cart-item:hover { border-color: #d1d1d1; }
        .cart-item-image {
          width: 120px;
          height: 120px;
          border-radius: var(--radius-md);
          overflow: hidden;
          flex-shrink: 0;
          background: var(--color-bg-alt);
        }
        .cart-item-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .cart-item-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.5rem;
          background: var(--color-bg-alt);
        }
        .cart-item-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .cart-item-name {
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 1.25rem;
          color: var(--color-text);
          margin-bottom: 8px;
        }
        .cart-item-name a {
          text-decoration: none;
          color: inherit;
          transition: color var(--transition-base);
        }
        .cart-item-name a:hover { color: var(--color-primary); }
        .cart-item-price {
          font-family: var(--font-heading);
          font-weight: 700;
          color: var(--color-text-secondary);
          font-size: 1.1rem;
        }
        .cart-item-controls {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-top: 12px;
        }
        .cart-qty-controls {
          display: flex;
          align-items: center;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          overflow: hidden;
          background: var(--color-bg);
        }
        .cart-qty-btn {
          width: 32px; height: 32px;
          background: transparent;
          border: none;
          color: var(--color-text);
          font-size: 1rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background var(--transition-base);
        }
        .cart-qty-btn:hover { background: var(--color-bg-alt); }
        .cart-qty-value {
          width: 40px;
          text-align: center;
          font-weight: 600;
          font-size: 0.95rem;
          color: var(--color-text);
        }
        .cart-remove-btn {
          background: none;
          border: none;
          color: #d32f2f;
          font-size: 0.9rem;
          cursor: pointer;
          font-weight: 500;
          transition: color var(--transition-base);
          padding: 0;
        }
        .cart-remove-btn:hover { color: #b71c1c; }
        .cart-item-subtotal {
          text-align: right;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 8px;
          min-width: 100px;
        }
        .cart-item-subtotal-label {
          font-size: 0.8rem;
          color: var(--color-text-muted);
        }
        .cart-item-subtotal-value {
          font-family: var(--font-heading);
          font-weight: 800;
          font-size: 1.35rem;
          color: var(--color-text);
        }
        /* Summary Card */
        .cart-summary {
          position: sticky;
          top: calc(var(--header-height) + 32px);
          background: var(--color-bg);
          border-radius: var(--radius-lg);
          padding: 32px;
          border: 1px solid var(--color-border);
          height: fit-content;
        }
        .cart-summary h3 {
          font-family: var(--font-heading);
          font-size: 1.35rem;
          font-weight: 800;
          margin-bottom: 24px;
          color: var(--color-text);
          letter-spacing: -0.02em;
        }
        .cart-summary-row {
          display: flex;
          justify-content: space-between;
          padding: 12px 0;
          font-size: 1rem;
          color: var(--color-text-secondary);
        }
        .cart-summary-total {
          display: flex;
          justify-content: space-between;
          padding: 20px 0 0;
          margin-top: 12px;
          border-top: 1px solid var(--color-border);
          font-family: var(--font-heading);
          font-weight: 800;
          font-size: 1.5rem;
          color: var(--color-text);
        }
        .cart-summary-total span:last-child {
          color: var(--color-primary);
        }
        .cart-place-order {
          margin-top: 24px;
          padding: 18px;
          font-size: 1.1rem;
          font-weight: 700;
          background: var(--color-primary);
          color: white;
          border: none;
          border-radius: var(--radius-md);
          width: 100%;
          cursor: pointer;
          transition: background var(--transition-base);
        }
        .cart-place-order:hover { background: var(--color-primary-hover); }
        .cart-empty {
          text-align: center;
          padding: 100px 20px;
          grid-column: 1 / -1;
          background: var(--color-bg);
        }
        .cart-empty-icon { font-size: 4rem; margin-bottom: 24px; display: block; }
        .cart-empty h3 {
          font-family: var(--font-heading);
          font-size: 2rem;
          font-weight: 800;
          margin-bottom: 12px;
          color: var(--color-text);
          letter-spacing: -0.02em;
        }
        .cart-empty p {
          color: var(--color-text-secondary);
          margin-bottom: 32px;
          font-size: 1.1rem;
        }
        @media (max-width: 900px) {
          .cart-layout { grid-template-columns: 1fr; gap: 32px; }
          .cart-summary { position: static; }
        }
        @media (max-width: 600px) {
          .cart-item { flex-wrap: wrap; gap: 16px; padding: 16px; }
          .cart-item-image { width: 100px; height: 100px; }
          .cart-item-subtotal {
            width: 100%;
            text-align: left;
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
            padding-top: 16px;
            border-top: 1px solid var(--color-border);
          }
        }
      `}</style>

      <div className="cart-page">
        <div className="cart-header">
          <div className="container">
            <h1 className="cart-title">🛒 Your Cart</h1>
            <p className="cart-count">
              {cartCount} item{cartCount !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="container">
          {cartItems.length > 0 ? (
            <div className="cart-layout">
              <div className="cart-items">
                {cartItems.map((item) => {
                  const product = item.products;
                  const subtotal = (product?.price || 0) * item.quantity;

                  return (
                    <div key={item.product_id} className="cart-item">
                      <div className="cart-item-image">
                        {product?.image_url ? (
                          <img src={product.image_url} alt={product.name} />
                        ) : (
                          <div className="cart-item-placeholder">📦</div>
                        )}
                      </div>

                      <div className="cart-item-info">
                        <div>
                          <div className="cart-item-name">
                            <Link to={`/product/${item.product_id}`}>{product?.name || 'Unknown Product'}</Link>
                          </div>
                          <div className="cart-item-price">₹{Number(product?.price || 0).toFixed(2)}</div>
                        </div>
                        <div className="cart-item-controls">
                          <div className="cart-qty-controls">
                            <button className="cart-qty-btn" onClick={() => updateQuantity(item.product_id, item.quantity - 1)}>−</button>
                            <span className="cart-qty-value">{item.quantity}</span>
                            <button className="cart-qty-btn" onClick={() => updateQuantity(item.product_id, item.quantity + 1)}>+</button>
                          </div>
                          <button className="cart-remove-btn" onClick={() => removeFromCart(item.product_id)}>🗑️ Remove</button>
                        </div>
                      </div>

                      <div className="cart-item-subtotal">
                        <span className="cart-item-subtotal-label">Subtotal</span>
                        <span className="cart-item-subtotal-value">₹{subtotal.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="cart-summary">
                <h3>Order Summary</h3>
                <div className="cart-summary-row">
                  <span>Items ({cartCount})</span>
                  <span>₹{getCartTotal().toFixed(2)}</span>
                </div>
                <div className="cart-summary-row">
                  <span>Delivery</span>
                  <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>FREE</span>
                </div>
                <div className="cart-summary-total">
                  <span>Total</span>
                  <span>₹{getCartTotal().toFixed(2)}</span>
                </div>
                <button
                  className="btn btn-primary btn-block cart-place-order"
                  onClick={handlePlaceOrder}
                  disabled={placingOrder}
                >
                  {placingOrder ? 'Placing Order...' : '🛍️ Place Order'}
                </button>
                <p style={{
                  textAlign: 'center',
                  fontSize: '0.8rem',
                  color: 'var(--color-text-muted)',
                  marginTop: '12px',
                }}>
                  Pay at the store or on delivery
                </p>
              </div>
            </div>
          ) : (
            <div className="cart-empty">
              <span className="cart-empty-icon">🛒</span>
              <h3>Your cart is empty</h3>
              <p>Looks like you haven't added anything to your cart yet.</p>
              <Link to="/" className="btn btn-primary">Start Shopping</Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
