import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { db } from '../../lib/firebase';
import {
  collection,
  getCountFromServer,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  doc,
  getDoc
} from 'firebase/firestore';
import LoadingSpinner from '../../components/LoadingSpinner';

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
      setLoading(true);

      // Fetch aggregations using getCountFromServer
      const [catCountSnap, prodCountSnap, orderCountSnap, pendingCountSnap] = await Promise.all([
        getCountFromServer(collection(db, 'categories')),
        getCountFromServer(collection(db, 'products')),
        getCountFromServer(collection(db, 'orders')),
        getCountFromServer(query(collection(db, 'orders'), where('status', '==', 'placed'))),
      ]);

      // Fetch 5 most recent orders
      const recentQuery = query(
        collection(db, 'orders'),
        orderBy('created_at', 'desc'),
        limit(5)
      );
      const recentSnap = await getDocs(recentQuery);
      
      let enrichedRecent = recentSnap.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      // Enrich orders with profiles
      if (enrichedRecent.length > 0) {
        const userIds = [...new Set(enrichedRecent.map(o => o.user_id).filter(Boolean))];
        if (userIds.length > 0) {
          const profilePromises = userIds.map(async (uid) => {
            const profileSnap = await getDoc(doc(db, 'profiles', uid));
            return [uid, profileSnap.exists() ? profileSnap.data() : null];
          });
          const profileResults = await Promise.all(profilePromises);
          const profileMap = new Map(profileResults);

          enrichedRecent = enrichedRecent.map(o => ({
            ...o,
            profiles: profileMap.get(o.user_id) || null,
          }));
        }
      }

      setStats({
        categories: catCountSnap.data().count || 0,
        products: prodCountSnap.data().count || 0,
        orders: orderCountSnap.data().count || 0,
        pendingOrders: pendingCountSnap.data().count || 0,
      });
      setRecentOrders(enrichedRecent);
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Categories', value: stats.categories, icon: '📁', color: 'rgba(56, 189, 248, 0.15)', link: '/admin/categories' },
    { label: 'Active Products', value: stats.products, icon: '📦', color: 'rgba(16, 185, 129, 0.15)', link: '/admin/products' },
    { label: 'Total Orders Placed', value: stats.orders, icon: '📋', color: 'rgba(245, 158, 11, 0.15)', link: '/admin/orders' },
    { label: 'Pending Fulfillment', value: stats.pendingOrders, icon: '⏳', color: 'rgba(239, 68, 68, 0.15)', link: '/admin/orders' },
  ];

  return (
    <>
      <style>{`
        .admin-dash-header {
          margin-bottom: 32px;
        }
        .dash-title {
          font-size: 2rem;
          font-weight: 800;
          color: var(--color-text);
          letter-spacing: -0.03em;
        }
        .stats-glass-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 36px;
        }
        .stat-glass-card {
          background: rgba(255, 255, 255, 0.68);
          backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-lg);
          padding: 24px;
          text-decoration: none;
          color: inherit;
          box-shadow: 0 12px 30px rgba(18, 50, 30, 0.05), inset 0 1px 1.5px rgba(255, 255, 255, 1);
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex;
          flex-direction: column;
          position: relative;
          overflow: hidden;
        }
        .stat-glass-card:hover {
          transform: translateY(-4px);
          background: rgba(255, 255, 255, 0.88);
          box-shadow: 0 20px 45px rgba(16, 117, 56, 0.15);
        }
        .stat-icon-lens {
          width: 48px; height: 48px;
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          margin-bottom: 14px;
          border: 1px solid rgba(255, 255, 255, 0.9);
          box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.9);
        }
        .stat-val {
          font-family: var(--font-heading);
          font-size: 2.2rem;
          font-weight: 800;
          color: var(--color-text);
          line-height: 1;
          margin-bottom: 6px;
        }
        .stat-lbl {
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--color-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .recent-glass-box {
          background: rgba(255, 255, 255, 0.68);
          backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-xl);
          padding: 32px;
          box-shadow: 0 20px 50px rgba(0,0,0,0.04), inset 0 1.5px 2px rgba(255,255,255,1);
        }
        .recent-box-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
        }
        .glass-table {
          width: 100%;
          border-collapse: collapse;
        }
        .glass-table th {
          text-align: left;
          padding: 12px 16px;
          font-size: 0.8rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--color-text-muted);
          border-bottom: 1px solid rgba(16, 117, 56, 0.1);
        }
        .glass-table td {
          padding: 16px;
          border-bottom: 1px solid rgba(16, 117, 56, 0.06);
          font-size: 0.92rem;
          font-weight: 600;
        }

        @media (max-width: 1024px) {
          .stats-glass-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 600px) {
          .stats-glass-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div>
        <div className="admin-dash-header">
          <h1 className="dash-title">Store Operations Dashboard</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
            Real-time retail overview, sales metrics, and catalog status.
          </p>
        </div>

        <div className="stats-glass-grid">
          {statCards.map((s, idx) => (
            <Link to={s.link} key={idx} className="stat-glass-card">
              <div className="stat-icon-lens" style={{ background: s.color }}>
                {s.icon}
              </div>
              <div className="stat-val">{loading ? '...' : s.value}</div>
              <div className="stat-lbl">{s.label}</div>
            </Link>
          ))}
        </div>

        <div className="recent-glass-box">
          <div className="recent-box-header">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Recent Customer Orders</h2>
            <Link to="/admin/orders" className="btn btn-outline btn-sm">
              View All Orders →
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : recentOrders.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer Name</th>
                    <th>Order Total</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(o => (
                    <tr key={o.id}>
                      <td style={{ fontFamily: 'monospace', color: 'var(--color-primary)' }}>
                        #{o.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td>{o.profiles?.name || 'Customer'}</td>
                      <td className="price">₹{Number(o.total).toFixed(2)}</td>
                      <td>
                        <span className={`badge ${o.status === 'delivered' ? 'badge-success' : o.status === 'confirmed' ? 'badge-accent' : 'badge-warning'}`}>
                          {o.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                        {new Date(o.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '32px', color: 'var(--color-text-muted)' }}>
              No orders placed yet. Customer orders will appear here automatically.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
