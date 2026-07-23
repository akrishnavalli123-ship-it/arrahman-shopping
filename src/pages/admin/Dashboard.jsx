import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { supabase } from '../../lib/supabase';

export default function Dashboard() {
  const [stats, setStats] = useState({
    categories: 0,
    products: 0,
    orders: 0,
    pendingOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [catRes, prodRes, orderRes, pendingRes, recentRes] = await Promise.all([
        supabase.from('categories').select('id', { count: 'exact', head: true }),
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'placed'),
        supabase.from('orders').select('*, profiles(name)').order('created_at', { ascending: false }).limit(5),
      ]);

      setStats({
        categories: catRes.count || 0,
        products: prodRes.count || 0,
        orders: orderRes.count || 0,
        pendingOrders: pendingRes.count || 0,
      });
      setRecentOrders(recentRes.data || []);
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Categories', value: stats.categories, icon: '📁', color: '#4facfe', link: '/admin/categories' },
    { label: 'Products', value: stats.products, icon: '📦', color: '#43e97b', link: '/admin/products' },
    { label: 'Total Orders', value: stats.orders, icon: '📋', color: '#f093fb', link: '/admin/orders' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: '⏳', color: '#fccb90', link: '/admin/orders' },
  ];

  return (
    <>
      <style>{`
        .dashboard-title {
          font-family: var(--font-heading);
          font-size: 1.8rem;
          font-weight: 800;
          color: var(--color-text);
          margin-bottom: 8px;
        }
        .dashboard-subtitle {
          color: var(--color-text-secondary);
          margin-bottom: 32px;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 40px;
        }
        .stat-card {
          background: white;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 24px;
          box-shadow: none;
          text-decoration: none;
          color: inherit;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }
        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-sm);
        }
        .stat-card-icon {
          font-size: 2rem;
          margin-bottom: 16px;
        }
        .stat-card-value {
          font-family: var(--font-heading);
          font-size: 2rem;
          font-weight: 700;
          color: var(--color-text);
          line-height: 1;
          margin-bottom: 8px;
        }
        .stat-card-label {
          font-size: 0.9rem;
          color: var(--color-text-secondary);
          font-weight: 500;
        }
        .stat-card-accent {
          display: none;
        }
        .recent-section {
          background: white;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 24px;
        }
        .recent-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .recent-title {
          font-family: var(--font-heading);
          font-size: 1.2rem;
          font-weight: 700;
        }
        .recent-table {
          width: 100%;
          border-collapse: collapse;
        }
        .recent-table th {
          text-align: left;
          padding: 12px;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--color-text-muted);
          border-bottom: 1px solid var(--color-border);
          font-weight: 600;
        }
        .recent-table td {
          padding: 14px 12px;
          font-size: 0.9rem;
          border-bottom: 1px solid var(--color-border);
          color: var(--color-text);
        }
        .status-badge {
          padding: 4px 12px;
          border-radius: var(--radius-md);
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: capitalize;
          display: inline-block;
        }
        .status-placed { background: #FEF3C7; color: #92400E; }
        .status-confirmed { background: #DBEAFE; color: #1E40AF; }
        .status-delivered { background: #D1FAE5; color: #065F46; }
        .skeleton-row {
          height: 20px;
          background: var(--color-bg-alt);
          border-radius: 4px;
          animation: pulse 1.5s infinite;
        }
        @media (max-width: 900px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 500px) {
          .stats-grid { grid-template-columns: 1fr; }
          .recent-table { font-size: 0.8rem; }
        }
      `}</style>

      <div>
        <h1 className="dashboard-title">Dashboard</h1>
        <p className="dashboard-subtitle">Welcome back! Here's an overview of your store.</p>

        {/* Stats Cards */}
        <div className="stats-grid">
          {statCards.map((stat, idx) => (
            <Link to={stat.link} key={idx} className="stat-card">
              <div className="stat-card-accent" style={{ background: stat.color }} />
              <div className="stat-card-icon">{stat.icon}</div>
              <div className="stat-card-value">
                {loading ? <div className="skeleton-row" style={{ width: '60px', height: '36px' }} /> : stat.value}
              </div>
              <div className="stat-card-label">{stat.label}</div>
            </Link>
          ))}
        </div>

        {/* Recent Orders */}
        <div className="recent-section">
          <div className="recent-header">
            <h2 className="recent-title">Recent Orders</h2>
            <Link to="/admin/orders" className="btn btn-sm btn-outline">View All</Link>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[1,2,3].map(i => <div key={i} className="skeleton-row" style={{ height: '40px' }} />)}
            </div>
          ) : recentOrders.length > 0 ? (
            <table className="recent-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id}>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                      {order.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td>{order.profiles?.name || 'Unknown'}</td>
                    <td style={{ fontWeight: 600 }}>₹{Number(order.total).toFixed(2)}</td>
                    <td>
                      <span className={`status-badge status-${order.status}`}>{order.status}</span>
                    </td>
                    <td style={{ color: 'var(--color-text-light)' }}>
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ color: 'var(--color-text-light)', textAlign: 'center', padding: '24px' }}>
              No orders yet. They'll appear here once customers start ordering.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
