import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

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
      const { data, error } = await supabase
        .from('orders')
        .select('*, profiles(name, phone)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingStatus(orderId);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;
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

  const statusStyles = {
    placed: { bg: '#FEF3C7', color: '#92400E', label: 'Placed' },
    confirmed: { bg: '#DBEAFE', color: '#1E40AF', label: 'Confirmed' },
    delivered: { bg: '#D1FAE5', color: '#065F46', label: 'Delivered' },
  };

  return (
    <>
      <style>{`
        .manage-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }
        .manage-title {
          font-family: var(--font-heading);
          font-size: 1.6rem;
          font-weight: 800;
          color: var(--color-text);
        }
        .orders-list { display: flex; flex-direction: column; gap: 16px; }
        .order-card {
          background: white;
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          overflow: hidden;
          transition: border-color 0.2s;
        }
        .order-card:hover { border-color: var(--color-text-muted); }
        .order-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px 20px;
          cursor: pointer;
          gap: 16px;
          flex-wrap: wrap;
        }
        .order-id {
          font-family: monospace;
          font-size: 0.85rem;
          background: var(--color-bg-alt);
          padding: 4px 10px;
          border-radius: var(--radius-xs);
          color: var(--color-text-secondary);
          border: 1px solid var(--color-border);
        }
        .order-customer {
          font-weight: 600;
          font-size: 0.95rem;
          color: var(--color-text);
        }
        .order-customer-phone {
          font-size: 0.8rem;
          color: var(--color-text-secondary);
        }
        .order-total {
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 1.1rem;
          color: var(--color-text);
        }
        .order-date {
          font-size: 0.8rem;
          color: var(--color-text-muted);
        }
        .order-status-badge {
          padding: 5px 14px;
          border-radius: 50px;
          font-size: 0.78rem;
          font-weight: 600;
          text-transform: capitalize;
        }
        .order-status-select {
          padding: 6px 12px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          cursor: pointer;
          width: auto;
          background: white;
        }
        .order-expand-icon {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          transition: transform 0.2s;
        }
        .order-expand-icon.expanded { transform: rotate(180deg); }
        .order-details {
          padding: 0 20px 20px;
          border-top: 1px solid var(--color-border);
          animation: fadeIn 0.2s ease;
        }
        .order-items-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 16px;
        }
        .order-items-table th {
          text-align: left;
          padding: 8px 10px;
          font-size: 0.75rem;
          text-transform: uppercase;
          color: var(--color-text-muted);
          border-bottom: 1px solid var(--color-border);
        }
        .order-items-table td {
          padding: 10px;
          font-size: 0.9rem;
          border-bottom: 1px solid var(--color-border);
        }
        .order-items-total {
          display: flex;
          justify-content: flex-end;
          padding: 12px 10px;
          font-weight: 700;
          font-size: 1.05rem;
          color: var(--color-text);
          font-family: var(--font-heading);
        }
        .order-item-image {
          width: 40px; height: 40px;
          border-radius: var(--radius-xs);
          object-fit: cover;
          background: var(--color-bg-alt);
          border: 1px solid var(--color-border);
        }
        .filter-pills {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .filter-pill {
          padding: 6px 16px;
          border-radius: 50px;
          border: 1px solid var(--color-border);
          background: white;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s;
          font-family: var(--font-body);
          color: var(--color-text);
        }
        .filter-pill.active {
          background: var(--color-primary-light);
          color: var(--color-primary);
          border-color: var(--color-primary);
          font-weight: 600;
        }
        .filter-pill:hover:not(.active) { border-color: var(--color-primary); }
        @media (max-width: 600px) {
          .order-card-header { flex-direction: column; align-items: flex-start; }
        }
      `}</style>

      <div>
        <div className="manage-header">
          <h1 className="manage-title">📋 Manage Orders</h1>
          <div className="filter-pills">
            {['all', 'placed', 'confirmed', 'delivered'].map(status => (
              <button
                key={status}
                className={`filter-pill ${filterStatus === status ? 'active' : ''}`}
                onClick={() => setFilterStatus(status)}
              >
                {status === 'all' ? `All (${orders.length})` : `${status.charAt(0).toUpperCase() + status.slice(1)} (${orders.filter(o => o.status === status).length})`}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-light)' }}>Loading orders...</div>
        ) : displayOrders.length > 0 ? (
          <div className="orders-list">
            {displayOrders.map(order => {
              const style = statusStyles[order.status] || statusStyles.placed;
              const isExpanded = expandedOrder === order.id;

              return (
                <div key={order.id} className="order-card">
                  <div className="order-card-header" onClick={() => setExpandedOrder(isExpanded ? null : order.id)}>
                    <div>
                      <span className="order-id">#{order.id.slice(0, 8).toUpperCase()}</span>
                      <div className="order-customer" style={{ marginTop: '4px' }}>
                        {order.profiles?.name || 'Unknown Customer'}
                      </div>
                      {order.profiles?.phone && (
                        <div className="order-customer-phone">📞 {order.profiles.phone}</div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div className="order-total">₹{Number(order.total).toFixed(2)}</div>
                        <div className="order-date">
                          {new Date(order.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                        </div>
                      </div>
                      <select
                        className="order-status-select"
                        value={order.status}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleStatusUpdate(order.id, e.target.value);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        disabled={updatingStatus === order.id}
                        style={{
                          background: style.bg,
                          color: style.color,
                          borderColor: style.bg,
                        }}
                      >
                        <option value="placed">Placed</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="delivered">Delivered</option>
                      </select>
                      <span className={`order-expand-icon ${isExpanded ? 'expanded' : ''}`}>▼</span>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="order-details">
                      <table className="order-items-table">
                        <thead>
                          <tr>
                            <th></th>
                            <th>Item</th>
                            <th>Price</th>
                            <th>Qty</th>
                            <th>Subtotal</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(order.items || []).map((item, idx) => (
                            <tr key={idx}>
                              <td>
                                {item.image_url ? (
                                  <img src={item.image_url} alt="" className="order-item-image" />
                                ) : (
                                  <span style={{ fontSize: '1.2rem' }}>📦</span>
                                )}
                              </td>
                              <td style={{ fontWeight: 500 }}>{item.name}</td>
                              <td>₹{Number(item.price).toFixed(2)}</td>
                              <td>{item.quantity}</td>
                              <td style={{ fontWeight: 600 }}>₹{(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="order-items-total">
                        Total: ₹{Number(order.total).toFixed(2)}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--color-text-light)', background: 'white', borderRadius: '16px' }}>
            <span style={{ fontSize: '3rem', display: 'block', marginBottom: '12px' }}>📋</span>
            <p>{filterStatus === 'all' ? 'No orders yet.' : `No ${filterStatus} orders.`}</p>
          </div>
        )}
      </div>
    </>
  );
}
