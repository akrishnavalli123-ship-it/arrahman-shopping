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
        .admin-layout-view {
          display: flex;
          min-height: 100vh;
          padding-top: var(--header-height);
          position: relative;
        }
        .admin-glass-sidebar {
          width: 260px;
          background: rgba(255, 255, 255, 0.75);
          backdrop-filter: var(--glass-blur-heavy);
          -webkit-backdrop-filter: var(--glass-blur-heavy);
          border-right: 1px solid rgba(255, 255, 255, 0.95);
          position: fixed;
          top: var(--header-height);
          left: 0;
          bottom: 0;
          display: flex;
          flex-direction: column;
          z-index: 1500;
          box-shadow: 10px 0 35px rgba(0, 0, 0, 0.03);
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .admin-sidebar-header {
          padding: 24px 20px 16px;
          border-bottom: 1px solid rgba(16, 117, 56, 0.1);
        }
        .admin-header-title {
          color: var(--color-text);
          font-family: var(--font-heading);
          font-size: 1.15rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .admin-user-tag {
          font-size: 0.8rem;
          color: var(--color-primary);
          font-weight: 700;
          margin-top: 4px;
        }
        .admin-nav-stack {
          flex: 1;
          padding: 16px 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .admin-glass-nav-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 18px;
          border-radius: var(--radius-full);
          color: var(--color-text-secondary);
          font-size: 0.92rem;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .admin-glass-nav-link:hover {
          background: rgba(16, 117, 56, 0.08);
          color: var(--color-primary);
          transform: translateX(4px);
        }
        .admin-glass-nav-link.active {
          background: var(--grad-primary);
          color: #FFFFFF;
          box-shadow: 0 6px 20px rgba(16, 117, 56, 0.35), inset 0 1px 1.5px rgba(255, 255, 255, 0.8);
        }
        .admin-content-pane {
          flex: 1;
          margin-left: 260px;
          padding: 32px var(--container-padding);
          min-height: calc(100vh - var(--header-height));
        }
        .admin-floating-toggle {
          display: none;
          position: fixed;
          bottom: 24px;
          left: 24px;
          width: 52px;
          height: 52px;
          background: var(--grad-primary);
          color: white;
          border: 1.5px solid rgba(255, 255, 255, 0.8);
          border-radius: 50%;
          font-size: 1.4rem;
          z-index: 2500;
          box-shadow: 0 10px 25px rgba(16, 117, 56, 0.45);
          cursor: pointer;
          align-items: center;
          justify-content: center;
        }

        @media (max-width: 900px) {
          .admin-glass-sidebar { transform: translateX(-100%); }
          .admin-glass-sidebar.open { transform: translateX(0); }
          .admin-content-pane { margin-left: 0; padding: 20px 16px; }
          .admin-floating-toggle { display: flex; }
        }
      `}</style>

      <div className="admin-layout-view">
        {sidebarOpen && (
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(8px)', zIndex: 1400 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside className={`admin-glass-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="admin-sidebar-header">
            <div className="admin-header-title">
              <span>⚙️ Store Console</span>
            </div>
            <div className="admin-user-tag">
              Logged in as {profile?.name || 'Administrator'}
            </div>
          </div>

          <nav className="admin-nav-stack">
            <NavLink to="/admin" end className={({ isActive }) => `admin-glass-nav-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span>📊</span> Dashboard
            </NavLink>
            <NavLink to="/admin/categories" className={({ isActive }) => `admin-glass-nav-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span>📁</span> Categories
            </NavLink>
            <NavLink to="/admin/products" className={({ isActive }) => `admin-glass-nav-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span>📦</span> Products
            </NavLink>
            <NavLink to="/admin/orders" className={({ isActive }) => `admin-glass-nav-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
              <span>📋</span> Orders
            </NavLink>

            <div style={{ height: '1px', background: 'rgba(16, 117, 56, 0.12)', margin: '12px 14px' }} />

            <NavLink to="/" className="admin-glass-nav-link" onClick={() => setSidebarOpen(false)}>
              <span>←</span> Customer Storefront
            </NavLink>
          </nav>
        </aside>

        <main className="admin-content-pane">
          <Outlet />
        </main>

        <button className="admin-floating-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? '✕' : '☰'}
        </button>
      </div>
    </>
  );
}
