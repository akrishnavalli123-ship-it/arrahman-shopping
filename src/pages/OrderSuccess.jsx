import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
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
      const orderSnap = await getDoc(doc(db, 'orders', id));
      if (orderSnap.exists()) {
        setOrder({ id: orderSnap.id, ...orderSnap.data() });
      }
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
        .order-success-view {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: calc(var(--header-height) + 24px) 20px 48px;
        }
        .success-glass-card {
          max-width: 540px;
          width: 100%;
          background: rgba(255, 255, 255, 0.72);
          backdrop-filter: var(--glass-blur-heavy);
          border: 1.5px solid rgba(255, 255, 255, 0.95);
          border-radius: var(--radius-xl);
          padding: 48px 36px;
          text-align: center;
          box-shadow: 0 30px 70px -10px rgba(16, 117, 56, 0.18), inset 0 2px 2px rgba(255, 255, 255, 1);
          animation: scaleUp 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .success-lens-orb {
          width: 80px; height: 80px;
          border-radius: var(--radius-full);
          background: var(--grad-primary);
          border: 2px solid rgba(255, 255, 255, 0.9);
          box-shadow: 0 12px 30px rgba(16, 117, 56, 0.4), inset 0 2px 2px rgba(255, 255, 255, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.4rem;
          color: white;
          margin: 0 auto 24px;
        }
        .success-title {
          font-size: 2rem;
          font-weight: 800;
          color: var(--color-text);
          letter-spacing: -0.03em;
          margin-bottom: 8px;
        }
        .success-items-box {
          background: rgba(255, 255, 255, 0.55);
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: var(--radius-lg);
          padding: 18px;
          margin: 24px 0;
          text-align: left;
        }
        .success-item-row {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid rgba(16, 117, 56, 0.08);
          font-size: 0.92rem;
        }
        .success-item-row:last-child { border-bottom: none; }
        .success-action-dock {
          display: flex;
          gap: 12px;
          justify-content: center;
          flex-wrap: wrap;
        }
      `}</style>

      <div className="order-success-view">
        <div className="success-glass-card">
          <div className="success-lens-orb">✓</div>
          <h1 className="success-title">Order Confirmed!</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
            Thank you for shopping at AR Rahman Shopping. We are preparing your items!
          </p>

          {order && (
            <>
              <div className="glass-pill" style={{ margin: '16px auto', display: 'inline-flex' }}>
                <span>Order ID: #{order.id.slice(0, 8).toUpperCase()}</span>
              </div>

              <div className="success-items-box">
                <div style={{ fontWeight: 800, fontSize: '0.82rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Purchased Items
                </div>
                {order.items.map((item, idx) => (
                  <div key={idx} className="success-item-row">
                    <span style={{ fontWeight: 600 }}>{item.name} × {item.quantity}</span>
                    <span className="price">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', marginTop: '8px', borderTop: '1px solid rgba(16,117,56,0.15)', fontWeight: 800, fontSize: '1.2rem' }}>
                  <span>Total Amount</span>
                  <span className="price">₹{Number(order.total).toFixed(2)}</span>
                </div>
              </div>
            </>
          )}

          <div className="success-action-dock">
            <Link to="/" className="btn btn-primary">
              🛍️ Continue Shopping
            </Link>
            <a
              href={`https://wa.me/918610241219?text=Hi!%20I%20just%20placed%20an%20order%20(ID:%20${order?.id?.slice(0, 8).toUpperCase()}).%20Please%20confirm.`}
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
