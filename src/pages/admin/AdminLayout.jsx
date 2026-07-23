import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <>
      <style>{`
        .admin-layout {
          display: flex;
          min-height: 100vh;
          padding-top: var(--header-height);
        }
        .admin-sidebar {
          width: 260px;
          background: var(--color-bg);
          border-right: 1px solid var(--color-border);
          position: fixed;
          top: var(--header-height);
          left: 0;
          bottom: 0;
          display: flex;
          flex-direction: column;
          z-index: 1500;
          transition: transform 0.3s ease;
        }
        .admin-sidebar-header {
          padding: 24px 20px;
          border-bottom: 1px solid var(--color-border);
        }
        .admin-sidebar-title {
          color: var(--color-text);
          font-family: var(--font-heading);
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 4px;
        }
        .admin-sidebar-role {
          color: var(--color-text-secondary);
          font-size: 0.8rem;
        }
        .admin-nav {
          flex: 1;
          padding: 16px 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .admin-nav-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          color: var(--color-text-secondary);
          font-size: 0.9rem;
          font-weight: 500;
          text-decoration: none;
          transition: all 0.2s ease;
          border-left: 3px solid transparent;
        }
        .admin-nav-link:hover {
          background: var(--color-bg-alt);
          color: var(--color-text);
        }
        .admin-nav-link.active {
          background: var(--color-primary-light);
          color: var(--color-primary);
          font-weight: 600;
          border-left-color: var(--color-primary);
        }
        .admin-nav-link-icon { font-size: 1.2rem; width: 24px; text-align: center; }
        .admin-nav-divider {
          height: 1px;
          background: var(--color-border);
          margin: 8px 16px;
        }
        .admin-sidebar-footer {
          padding: 16px 12px;
          border-top: 1px solid var(--color-border);
        }
        .admin-back-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 16px;
          color: var(--color-text-secondary);
          font-size: 0.85rem;
          text-decoration: none;
          border-radius: var(--radius-sm);
          transition: all 0.2s;
        }
        .admin-back-link:hover {
          color: var(--color-text);
          background: var(--color-bg-alt);
        }
        .admin-content {
          flex: 1;
          margin-left: 260px;
          padding: 32px;
          background: #F7F7F8;
          min-height: calc(100vh - var(--header-height));
        }
        .admin-mobile-toggle {
          display: none;
          position: fixed;
          bottom: 20px;
          left: 20px;
          width: 50px;
          height: 50px;
          background: var(--color-primary);
          color: white;
          border: none;
          border-radius: 50%;
          font-size: 1.3rem;
          z-index: 1600;
          box-shadow: var(--shadow-sm);
          cursor: pointer;
        }
        .admin-sidebar-overlay {
          display: none;
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          z-index: 1400;
        }
        @media (max-width: 900px) {
          .admin-sidebar {
            transform: translateX(-100%);
          }
          .admin-sidebar.open {
            transform: translateX(0);
          }
          .admin-content {
            margin-left: 0;
            padding: 20px 16px;
          }
          .admin-mobile-toggle { display: flex; align-items: center; justify-content: center; }
          .admin-sidebar-overlay.open { display: block; }
        }
      `}</style>

      <div className="admin-layout">
        {/* Sidebar Overlay (mobile) */}
        <div
          className={`admin-sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
          onClick={() => setSidebarOpen(false)}
        />

        {/* Sidebar */}
        <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="admin-sidebar-header">
            <div className="admin-sidebar-title">⚙️ Admin Panel</div>
            <div className="admin-sidebar-role">
              Logged in as {profile?.name || 'Admin'}
            </div>
          </div>

          <nav className="admin-nav">
            <NavLink to="/admin" end className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span className="admin-nav-link-icon">📊</span> Dashboard
            </NavLink>
            <NavLink to="/admin/categories" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span className="admin-nav-link-icon">📁</span> Categories
            </NavLink>
            <NavLink to="/admin/products" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span className="admin-nav-link-icon">📦</span> Products
            </NavLink>
            <NavLink to="/admin/orders" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span className="admin-nav-link-icon">📋</span> Orders
            </NavLink>

            <div className="admin-nav-divider" />

            <NavLink to="/" className="admin-back-link" onClick={() => setSidebarOpen(false)}>
              ← Back to Store
            </NavLink>
          </nav>
        </aside>

        {/* Content */}
        <main className="admin-content">
          <Outlet />
        </main>

        {/* Mobile Toggle */}
        <button className="admin-mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? '✕' : '☰'}
        </button>
      </div>
    </>
  );
}
