import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setProfileMenuOpen(false);
  }, [location]);

  useEffect(() => {
    const handleClick = (e) => {
      if (profileMenuOpen && !e.target.closest('.profile-wrapper')) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [profileMenuOpen]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <>
      <style>{`
        .site-header-wrapper {
          position: fixed;
          top: 0; left: 0; right: 0;
          height: var(--header-height);
          z-index: 2000;
          padding: 12px var(--container-padding);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .site-header-wrapper.scrolled {
          padding-top: 8px;
        }
        .header-capsule {
          max-width: var(--container-max);
          width: 100%;
          height: 100%;
          background: rgba(255, 255, 255, 0.72);
          backdrop-filter: var(--glass-blur);
          -webkit-backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: var(--radius-full);
          box-shadow: 0 15px 35px -10px rgba(16, 117, 56, 0.12), inset 0 1px 1.5px rgba(255, 255, 255, 0.95);
          padding: 0 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: all 0.3s ease;
        }
        .site-header-wrapper.scrolled .header-capsule {
          background: rgba(255, 255, 255, 0.86);
          box-shadow: 0 20px 45px -10px rgba(16, 117, 56, 0.18), inset 0 1px 2px rgba(255, 255, 255, 1);
        }
        .header-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
        }
        .header-logo-orb {
          width: 42px; height: 42px;
          border-radius: var(--radius-full);
          background: var(--grad-primary);
          border: 1.5px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 6px 18px rgba(16, 117, 56, 0.4), inset 0 2px 2px rgba(255, 255, 255, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          position: relative;
          overflow: hidden;
        }
        .header-logo-orb::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 50%;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0) 100%);
        }
        .header-logo-text {
          font-family: var(--font-heading);
          font-weight: 800;
          font-size: 0.95rem;
          color: #FFFFFF;
          letter-spacing: -0.02em;
          position: relative;
          z-index: 1;
        }
        .header-titles {
          display: flex;
          flex-direction: column;
        }
        .header-shop-name {
          font-size: 1.05rem;
          font-weight: 800;
          color: var(--color-text);
          line-height: 1.15;
          letter-spacing: -0.03em;
        }
        .header-tagline {
          font-size: 0.72rem;
          color: var(--color-primary);
          font-weight: 600;
          letter-spacing: 0.01em;
        }
        .desktop-nav {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .nav-pill {
          color: var(--color-text-secondary);
          font-weight: 600;
          font-size: 0.9rem;
          padding: 8px 18px;
          border-radius: var(--radius-full);
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          text-decoration: none;
          position: relative;
        }
        .nav-pill:hover {
          color: var(--color-primary);
          background: rgba(16, 117, 56, 0.08);
        }
        .nav-pill.active {
          color: #FFFFFF;
          background: var(--grad-primary);
          box-shadow: 0 6px 18px rgba(16, 117, 56, 0.35), inset 0 1px 1.5px rgba(255, 255, 255, 0.7);
        }
        .cart-glass-pill {
          position: relative;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 18px;
          border-radius: var(--radius-full);
          background: rgba(255, 255, 255, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.9);
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.04), inset 0 1px 1.5px rgba(255, 255, 255, 0.85);
          text-decoration: none;
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--color-text);
          transition: all 0.25s ease;
        }
        .cart-glass-pill:hover {
          transform: translateY(-2px);
          background: rgba(255, 255, 255, 0.95);
          box-shadow: 0 8px 25px rgba(16, 117, 56, 0.15);
          border-color: rgba(16, 117, 56, 0.3);
        }
        .cart-liquid-badge {
          background: var(--grad-accent);
          color: #1a160d;
          font-size: 0.75rem;
          font-weight: 800;
          padding: 2px 8px;
          border-radius: var(--radius-full);
          box-shadow: 0 2px 8px rgba(212, 144, 28, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.9);
        }
        .profile-wrapper { position: relative; }
        .profile-glass-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(255, 255, 255, 0.65);
          backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-full);
          padding: 5px 14px 5px 6px;
          color: var(--color-text);
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.04), inset 0 1px 1.5px rgba(255, 255, 255, 0.85);
        }
        .profile-glass-btn:hover {
          transform: translateY(-2px);
          background: rgba(255, 255, 255, 0.92);
          box-shadow: 0 8px 25px rgba(16, 117, 56, 0.12);
        }
        .profile-liquid-avatar {
          width: 32px; height: 32px;
          border-radius: 50%;
          background: var(--grad-primary);
          border: 1px solid rgba(255, 255, 255, 0.8);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 0.82rem;
          box-shadow: 0 4px 10px rgba(16, 117, 56, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.8);
        }
        .profile-name { font-size: 0.88rem; font-weight: 700; }
        .glass-dropdown {
          position: absolute;
          top: calc(100% + 10px); right: 0;
          background: rgba(255, 255, 255, 0.88);
          backdrop-filter: var(--glass-blur-heavy);
          -webkit-backdrop-filter: var(--glass-blur-heavy);
          border-radius: var(--radius-lg);
          border: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow: 0 25px 50px -10px rgba(10, 40, 20, 0.2), inset 0 1px 2px rgba(255, 255, 255, 1);
          min-width: 220px;
          overflow: hidden;
          animation: scaleUp 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          z-index: 2100;
          padding: 8px;
        }
        .dropdown-header {
          padding: 12px 14px;
          border-bottom: 1px solid rgba(16, 117, 56, 0.1);
          margin-bottom: 4px;
        }
        .dropdown-user-name { font-weight: 800; color: var(--color-text); font-size: 0.95rem; }
        .dropdown-email { font-size: 0.8rem; color: var(--color-text-muted); }
        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          width: 100%;
          background: none;
          border: none;
          border-radius: var(--radius-sm);
          color: var(--color-text);
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .dropdown-item:hover {
          background: rgba(16, 117, 56, 0.08);
          color: var(--color-primary);
          transform: translateX(3px);
        }
        .mobile-actions {
          display: none;
          align-items: center;
          gap: 10px;
        }
        .hamburger-glass-btn {
          width: 40px; height: 40px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.8);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4.5px;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0,0,0,0.04);
        }
        .hamburger-line {
          width: 18px; height: 2px;
          background: var(--color-text);
          border-radius: 2px;
          transition: all 0.25s ease;
        }
        .hamburger-glass-btn.open .hamburger-line:nth-child(1) { transform: rotate(45deg) translate(4.5px, 4.5px); }
        .hamburger-glass-btn.open .hamburger-line:nth-child(2) { opacity: 0; }
        .hamburger-glass-btn.open .hamburger-line:nth-child(3) { transform: rotate(-45deg) translate(4.5px, -4.5px); }
        
        .mobile-menu-overlay {
          position: fixed;
          inset: 0;
          background: rgba(12, 24, 18, 0.4);
          backdrop-filter: blur(12px);
          z-index: 2500;
          animation: fadeIn 0.2s ease;
        }
        .mobile-glass-drawer {
          position: fixed;
          top: 0; right: 0; bottom: 0;
          width: 300px;
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: var(--glass-blur-heavy);
          border-left: 1px solid rgba(255, 255, 255, 0.95);
          box-shadow: -20px 0 50px rgba(0, 0, 0, 0.15);
          z-index: 3000;
          transform: translateX(100%);
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .mobile-glass-drawer.open { transform: translateX(0); }
        .mobile-drawer-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 16px;
          border-bottom: 1px solid rgba(16, 117, 56, 0.1);
        }
        .mobile-nav-link {
          padding: 12px 18px;
          border-radius: var(--radius-full);
          font-weight: 700;
          font-size: 0.95rem;
          color: var(--color-text);
          text-decoration: none;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .mobile-nav-link:hover, .mobile-nav-link.active {
          background: var(--grad-primary);
          color: #FFFFFF;
          box-shadow: 0 6px 20px rgba(16, 117, 56, 0.35);
        }

        @media (max-width: 860px) {
          .desktop-nav { display: none !important; }
          .mobile-actions { display: flex !important; }
          .header-tagline { display: none; }
        }
      `}</style>

      <div className={`site-header-wrapper ${scrolled ? 'scrolled' : ''}`}>
        <header className="header-capsule">
          <Link to="/" className="header-brand">
            <div className="header-logo-orb">
              <span className="header-logo-text">AR</span>
            </div>
            <div className="header-titles">
              <span className="header-shop-name">AR Rahman Shopping</span>
              <span className="header-tagline">More Value in Every Visit</span>
            </div>
          </Link>

          <nav className="desktop-nav">
            <Link to="/" className={`nav-pill ${location.pathname === '/' ? 'active' : ''}`}>
              Home
            </Link>

            <Link to="/cart" className="cart-glass-pill">
              <span>🛒 Cart</span>
              {cartCount > 0 && <span className="cart-liquid-badge">{cartCount}</span>}
            </Link>

            {user ? (
              <div className="profile-wrapper">
                <button className="profile-glass-btn" onClick={() => setProfileMenuOpen(!profileMenuOpen)}>
                  <span className="profile-liquid-avatar">
                    {(profile?.name || user.email || '?')[0].toUpperCase()}
                  </span>
                  <span className="profile-name">{profile?.name?.split(' ')[0] || 'Account'}</span>
                  <span style={{ fontSize: '0.65rem', opacity: 0.6 }}>▾</span>
                </button>
                {profileMenuOpen && (
                  <div className="glass-dropdown">
                    <div className="dropdown-header">
                      <div className="dropdown-user-name">{profile?.name || 'Customer'}</div>
                      <div className="dropdown-email">{user.email}</div>
                    </div>
                    {isAdmin && (
                      <Link to="/admin" className="dropdown-item" onClick={() => setProfileMenuOpen(false)}>
                        ⚙️ Admin Console
                      </Link>
                    )}
                    <button className="dropdown-item" onClick={handleSignOut}>
                      ↗ Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                Sign In
              </Link>
            )}
          </nav>

          <div className="mobile-actions">
            <Link to="/cart" className="cart-glass-pill" style={{ padding: '6px 12px' }}>
              <span>🛒</span>
              {cartCount > 0 && <span className="cart-liquid-badge">{cartCount}</span>}
            </Link>
            <button className={`hamburger-glass-btn ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
              <span className="hamburger-line" />
              <span className="hamburger-line" />
              <span className="hamburger-line" />
            </button>
          </div>
        </header>
      </div>

      {menuOpen && <div className="mobile-menu-overlay" onClick={() => setMenuOpen(false)} />}
      <div className={`mobile-glass-drawer ${menuOpen ? 'open' : ''}`}>
        <div className="mobile-drawer-header">
          <div className="header-brand">
            <div className="header-logo-orb">
              <span className="header-logo-text">AR</span>
            </div>
            <span className="header-shop-name" style={{ fontSize: '0.95rem' }}>AR Rahman Shopping</span>
          </div>
          <button onClick={() => setMenuOpen(false)} style={{ background: 'none', fontSize: '1.2rem', color: 'var(--color-text)' }}>✕</button>
        </div>
        <Link to="/" className={`mobile-nav-link ${location.pathname === '/' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
          🏠 Home
        </Link>
        <Link to="/cart" className="mobile-nav-link" onClick={() => setMenuOpen(false)}>
          🛒 Cart {cartCount > 0 && `(${cartCount})`}
        </Link>
        {user ? (
          <>
            <div style={{ height: '1px', background: 'rgba(16,117,56,0.1)', margin: '8px 0' }} />
            <div style={{ padding: '8px 18px' }}>
              <div style={{ fontWeight: 800 }}>{profile?.name || 'Account'}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{user.email}</div>
            </div>
            {isAdmin && (
              <Link to="/admin" className="mobile-nav-link" onClick={() => setMenuOpen(false)}>
                ⚙️ Admin Console
              </Link>
            )}
            <button className="mobile-nav-link" onClick={handleSignOut} style={{ width: '100%', textAlign: 'left', background: 'none' }}>
              ↗ Sign Out
            </button>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary" onClick={() => setMenuOpen(false)} style={{ marginTop: '12px' }}>
            Sign In
          </Link>
        )}
      </div>
    </>
  );
}
