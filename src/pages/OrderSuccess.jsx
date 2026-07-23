import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { supabase } from '../lib/supabase';
import LoadingSpinner from '../components/LoadingSpinner';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setOrder(data);
    } catch (err) {
      console.error('Error fetching order:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="page-content"><LoadingSpinner fullPage /></div>;

  return (
    <>
      <style>{`
        .order-success-page {
          padding-top: var(--header-height);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-bg);
          padding: calc(var(--header-height) + 20px) 20px 40px;
        }
        .order-success-card {
          max-width: 540px;
          width: 100%;
          background: white;
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          padding: 64px 40px;
          text-align: center;
        }
        .order-success-icon {
          width: 64px; height: 64px;
          background: var(--color-primary);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          font-size: 2rem;
          font-weight: bold;
        }
        .order-success-title {
          font-family: var(--font-heading);
          font-size: 2.25rem;
          font-weight: 800;
          color: var(--color-text);
          margin-bottom: 12px;
          letter-spacing: -0.02em;
        }
        .order-success-subtitle {
          color: var(--color-text-secondary);
          font-size: 1.05rem;
          margin-bottom: 32px;
        }
        .order-success-id {
          display: inline-block;
          padding: 8px 16px;
          background: var(--color-bg-alt);
          border-radius: var(--radius-sm);
          font-family: monospace;
          font-size: 0.95rem;
          color: var(--color-text-secondary);
          margin-bottom: 32px;
          border: 1px solid var(--color-border);
        }
        .order-success-details {
          text-align: left;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          overflow: hidden;
          margin-bottom: 32px;
        }
        .order-success-detail-header {
          padding: 16px 20px;
          background: var(--color-bg-alt);
          font-weight: 700;
          font-size: 0.9rem;
          color: var(--color-text);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid var(--color-border);
        }
        .order-success-item {
          display: flex;
          justify-content: space-between;
          padding: 16px 20px;
          border-bottom: 1px solid var(--color-border);
          font-size: 0.95rem;
        }
        .order-success-item:last-child { border-bottom: none; }
        .order-success-item-name { color: var(--color-text); }
        .order-success-item-qty { color: var(--color-text-muted); }
        .order-success-item-price { font-weight: 600; color: var(--color-text); }
        .order-success-total {
          display: flex;
          justify-content: space-between;
          padding: 20px;
          background: var(--color-bg-alt);
          font-weight: 800;
          font-size: 1.25rem;
          color: var(--color-primary);
          border-top: 1px solid var(--color-border);
        }
        .order-success-actions {
          display: flex;
          gap: 16px;
          justify-content: center;
          flex-wrap: wrap;
        }
        .order-success-actions .btn {
          flex: 1;
          min-width: 200px;
          padding: 14px 20px;
          font-weight: 600;
          border-radius: var(--radius-md);
        }
        .order-success-actions .btn-primary {
          background: var(--color-primary);
          color: white;
          border: none;
        }
        .order-success-actions .btn-primary:hover { background: var(--color-primary-hover); }
        .order-success-actions .btn-outline {
          background: transparent;
          color: var(--color-text);
          border: 1px solid var(--color-border);
        }
        .order-success-actions .btn-outline:hover { background: var(--color-bg-alt); }
      `}</style>

      <div className="order-success-page">
        <div className="order-success-card">
          <div className="order-success-icon">✓</div>
          <h1 className="order-success-title">Order Placed! 🎉</h1>
          <p className="order-success-subtitle">
            Thank you for shopping with AR Rahman Shopping!
          </p>

          {order && (
            <>
              <div className="order-success-id">
                Order ID: {order.id.slice(0, 8).toUpperCase()}
              </div>

              <div className="order-success-details">
                <div className="order-success-detail-header">Order Items</div>
                {order.items.map((item, idx) => (
                  <div key={idx} className="order-success-item">
                    <span className="order-success-item-name">
                      {item.name}
                      <span className="order-success-item-qty"> × {item.quantity}</span>
                    </span>
                    <span className="order-success-item-price">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
                <div className="order-success-total">
                  <span>Total</span>
                  <span>₹{Number(order.total).toFixed(2)}</span>
                </div>
              </div>
            </>
          )}

          <div className="order-success-actions">
            <Link to="/" className="btn btn-primary">🛍️ Continue Shopping</Link>
            <a
              href={`https://wa.me/916385119182?text=Hi!%20I%20just%20placed%20an%20order%20(ID:%20${order?.id?.slice(0, 8).toUpperCase()}).%20Please%20confirm.`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              💬 WhatsApp Confirmation
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
