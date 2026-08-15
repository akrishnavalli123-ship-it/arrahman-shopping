import { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import {
  collection,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  query,
  orderBy
} from 'firebase/firestore';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      
      const ordersQuery = query(collection(db, 'orders'), orderBy('created_at', 'desc'));
      const qSnap = await getDocs(ordersQuery);
      
      const ordersList = qSnap.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      if (ordersList.length > 0) {
        const userIds = [...new Set(ordersList.map(o => o.user_id).filter(Boolean))];
        let profileMap = new Map();
        
        if (userIds.length > 0) {
          const profilePromises = userIds.map(async (uid) => {
            const profileSnap = await getDoc(doc(db, 'profiles', uid));
            return [uid, profileSnap.exists() ? profileSnap.data() : null];
          });
          
          const profileResults = await Promise.all(profilePromises);
          profileMap = new Map(profileResults);
        }

        const enriched = ordersList.map(o => ({
          ...o,
          profiles: profileMap.get(o.user_id) || null,
        }));
        setOrders(enriched);
      } else {
        setOrders([]);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingStatus(orderId);
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      fetchOrders();
    } catch (err) {
      console.error('Status update error:', err);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const displayOrders = filterStatus === 'all'
    ? orders
    : orders.filter(o => o.status === filterStatus);

  return (
    <>
      <style>{`
        .admin-orders-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 28px;
          flex-wrap: wrap;
          gap: 16px;
        }
        .orders-stack-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .order-glass-card {
          background: rgba(255, 255, 255, 0.68);
          backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: 0 10px 25px rgba(18, 50, 30, 0.05), inset 0 1px 1.5px rgba(255, 255, 255, 1);
          transition: all 0.25s ease;
        }
        .order-glass-card:hover {
          box-shadow: 0 15px 35px rgba(16, 117, 56, 0.12);
        }
        .order-card-header-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          cursor: pointer;
          flex-wrap: wrap;
          gap: 16px;
        }
        .order-customer-block {
          display: flex;
          flex-direction: column;
        }
        .order-customer-name {
          font-weight: 800;
          font-size: 1.05rem;
          color: var(--color-text);
        }
        .order-customer-phone {
          font-size: 0.82rem;
          color: var(--color-text-secondary);
        }
        .order-expanded-details {
          padding: 0 24px 24px;
          border-top: 1px solid rgba(16, 117, 56, 0.08);
          background: rgba(255, 255, 255, 0.4);
        }
      `}</style>

      <div>
        <div className="admin-orders-header">
          <div>
            <h1 className="admin-page-title">📋 Store Orders</h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
              Track customer orders, review cart items, and update fulfillment status.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['all', 'placed', 'confirmed', 'delivered'].map(st => (
              <button
                key={st}
                className={`btn btn-sm ${filterStatus === st ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilterStatus(st)}
              >
                {st.toUpperCase()} ({st === 'all' ? orders.length : orders.filter(o => o.status === st).length})
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : displayOrders.length > 0 ? (
          <div className="orders-stack-list">
            {displayOrders.map(order => {
              const isExpanded = expandedOrder === order.id;

              return (
                <div key={order.id} className="order-glass-card">
                  <div className="order-card-header-bar" onClick={() => setExpandedOrder(isExpanded ? null : order.id)}>
                    <div className="order-customer-block">
                      <div style={{ fontFamily: 'monospace', color: 'var(--color-primary)', fontWeight: 800 }}>
                        #{order.id.slice(0, 8).toUpperCase()}
                      </div>
                      <div className="order-customer-name">
                        {order.profiles?.name || 'Customer'}
                      </div>
                      {order.profiles?.phone && (
                        <div className="order-customer-phone">📞 {order.profiles.phone}</div>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div className="price" style={{ fontSize: '1.25rem' }}>₹{Number(order.total).toFixed(2)}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          {new Date(order.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                        </div>
                      </div>

                      <select
                        className="glass-select"
                        value={order.status}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleStatusUpdate(order.id, e.target.value);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        disabled={updatingStatus === order.id}
                        style={{
                          fontWeight: 800,
                          background: order.status === 'delivered' ? 'rgba(22,163,74,0.15)' : order.status === 'confirmed' ? 'rgba(212,144,28,0.15)' : 'rgba(245,158,11,0.15)',
                          color: order.status === 'delivered' ? '#15803D' : order.status === 'confirmed' ? '#925808' : '#B45309',
                        }}
                      >
                        <option value="placed">PLACED</option>
                        <option value="confirmed">CONFIRMED</option>
                        <option value="delivered">DELIVERED</option>
                      </select>

                      <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                        ▼
                      </span>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="order-expanded-details">
                      <table className="glass-table" style={{ marginTop: '16px' }}>
                        <thead>
                          <tr>
                            <th>Item Name</th>
                            <th>Unit Price</th>
                            <th>Qty</th>
                            <th>Subtotal</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(order.items || []).map((item, idx) => (
                            <tr key={idx}>
                              <td style={{ fontWeight: 700 }}>{item.name}</td>
                              <td>₹{Number(item.price).toFixed(2)}</td>
                              <td>{item.quantity}</td>
                              <td className="price">₹{(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass-panel empty-state">
            <span className="empty-state-icon">📋</span>
            <h3>No orders in this category</h3>
            <p>Customer orders will appear here as soon as they are placed.</p>
          </div>
        )}
      </div>
    </>
  );
}
