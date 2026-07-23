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
    const handleScroll = () => setScrolled(window.scrollY > 10);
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
        .site-header {
          position: fixed;
          top: 0; left: 0; right: 0;
          height: var(--header-height);
          background: #FFFFFF;
          z-index: 2000;
          transition: box-shadow 0.2s ease;
          border-bottom: 1px solid var(--color-border);
        }
        .site-header.scrolled {
          box-shadow: 0 1px 8px rgba(0,0,0,0.04);
        }
        .header-inner {
          max-width: var(--container-max);
          margin: 0 auto;
          padding: 0 var(--container-padding);
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .header-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
        }
        .header-logo-circle {
          width: 36px; height: 36px;
          border-radius: 8px;
          background: var(--color-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .header-logo-initials {
          font-weight: 800;
          font-size: 0.8rem;
          color: #FFFFFF;
          letter-spacing: -0.02em;
        }
        .header-shop-name {
          font-size: 1rem;
          font-weight: 700;
          color: var(--color-text);
          line-height: 1.2;
          letter-spacing: -0.02em;
        }
        .header-tagline {
          font-size: 0.68rem;
          color: var(--color-text-muted);
          font-weight: 400;
        }
        .desktop-nav {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .nav-link {
          color: var(--color-text-secondary);
          font-weight: 500;
          font-size: 0.88rem;
          padding: 6px 12px;
          border-radius: var(--radius-sm);
          transition: all 0.15s ease;
          text-decoration: none;
        }
        .nav-link:hover {
          color: var(--color-text);
          background: var(--color-bg-alt);
        }
        .nav-link.active {
          color: var(--color-primary);
          background: var(--color-primary-light);
        }
        .cart-link {
          position: relative;
          display: flex;
          align-items: center;
          padding: 6px 12px;
          text-decoration: none;
          border-radius: var(--radius-sm);
          transition: background 0.15s;
        }
        .cart-link:hover { background: var(--color-bg-alt); }
        .cart-icon { font-size: 1.2rem; }
        .cart-badge {
          position: absolute;
          top: 0; right: 4px;
          background: var(--color-primary);
          color: #FFFFFF;
          font-size: 0.65rem;
          font-weight: 700;
          width: 18px; height: 18px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .profile-wrapper { position: relative; }
        .profile-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--color-bg-alt);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-full);
          padding: 4px 12px 4px 4px;
          color: var(--color-text);
          cursor: pointer;
          transition: border-color 0.15s;
        }
        .profile-btn:hover { border-color: #CBCBCB; }
        .profile-avatar {
          width: 28px; height: 28px;
          border-radius: 50%;
          background: var(--color-primary);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.75rem;
          flex-shrink: 0;
        }
        .profile-name { font-size: 0.85rem; font-weight: 500; }
        .dropdown {
          position: absolute;
          top: calc(100% + 6px); right: 0;
          background: white;
          border-radius: var(--radius-md);
          border: 1px solid var(--color-border);
          box-shadow: var(--shadow-lg);
          min-width: 200px;
          overflow: hidden;
          animation: fadeIn 0.12s ease;
          z-index: 100;
        }
        .dropdown-header {
          padding: 12px 14px;
          border-bottom: 1px solid var(--color-border);
          font-size: 0.85rem;
        }
        .dropdown-email { font-size: 0.78rem; color: var(--color-text-muted); }
        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          width: 100%;
          background: none;
          border: none;
          color: var(--color-text);
          font-size: 0.85rem;
          cursor: pointer;
          transition: background 0.12s;
          text-decoration: none;
        }
        .dropdown-item:hover { background: var(--color-bg-alt); }
        .mobile-actions {
          display: none;
          align-items: center;
          gap: 8px;
        }
        .hamburger-btn {
          display: flex;
          flex-direction: column;
          gap: 4px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 6px;
          border-radius: var(--radius-sm);
        }
        .hamburger-btn:hover { background: var(--color-bg-alt); }
        .hamburger-line {
          width: 20px; height: 1.5px;
          background: var(--color-text);
          transition: all 0.25s ease;
          display: block;
        }
        .hamburger-btn.open .hamburger-line:nth-child(1) {
          transform: rotate(45deg) translate(4px, 4px);
        }
        .hamburger-btn.open .hamburger-line:nth-child(2) { opacity: 0; }
        .hamburger-btn.open .hamburger-line:nth-child(3) {
          transform: rotate(-45deg) translate(4px, -4px);
        }
        .menu-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.3);
          z-index: 2500;
          animation: fadeIn 0.15s ease;
        }
        .mobile-menu {
          position: fixed;
          top: 0; left: 0; bottom: 0;
          width: 280px;
          background: #FFFFFF;
          z-index: 3000;
          transform: translateX(-100%);
          transition: transform 0.25s ease;
          overflow-y: auto;
          border-right: 1px solid var(--color-border);
        }
        .mobile-menu.open { transform: translateX(0); }
        .mobile-menu-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 20px;
          border-bottom: 1px solid var(--color-border);
        }
        .mobile-nav { padding: 8px 0; display: flex; flex-direction: column; }
        .mobile-nav-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 20px;
          color: var(--color-text-secondary);
          font-size: 0.9rem;
          font-weight: 500;
          text-decoration: none;
          background: none;
          border: none;
          width: 100%;
          text-align: left;
          cursor: pointer;
          transition: background 0.12s, color 0.12s;
          font-family: var(--font-body);
        }
        .mobile-nav-link:hover {
          background: var(--color-bg-alt);
          color: var(--color-text);
        }
        .mobile-nav-divider {
          height: 1px;
          background: var(--color-border);
          margin: 4px 16px;
        }
        .mobile-user-info {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 20px;
        }
        .mobile-user-name { color: var(--color-text); font-weight: 600; font-size: 0.9rem; }
        .mobile-user-email { color: var(--color-text-muted); font-size: 0.78rem; }
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-actions { display: flex !important; }
          .header-shop-name { font-size: 0.9rem; }
          .header-tagline { display: none; }
        }
      `}</style>

      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="header-inner">
          <Link to="/" className="header-brand">
            <div className="header-logo-circle">
              <span className="header-logo-initials">AR</span>
            </div>
            <div>
              <h1 className="header-shop-name">AR Rahman Shopping</h1>
              <p className="header-tagline">More Value in Every Visit</p>
            </div>
          </Link>

          <nav className="desktop-nav">
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
              Home
            </Link>

            <Link to="/cart" className="cart-link">
              <span className="cart-icon">🛒</span>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>

            {user ? (
              <div className="profile-wrapper">
                <button className="profile-btn" onClick={() => setProfileMenuOpen(!profileMenuOpen)}>
                  <span className="profile-avatar">
                    {(profile?.name || user.email || '?')[0].toUpperCase()}
                  </span>
                  <span className="profile-name">{profile?.name || 'Account'}</span>
                  <span style={{ fontSize: '0.6rem', opacity: 0.5 }}>▾</span>
                </button>
                {profileMenuOpen && (
                  <div className="dropdown">
                    <div className="dropdown-header">
                      <strong>{profile?.name || 'User'}</strong>
                      <div className="dropdown-email">{user.email}</div>
                    </div>
                    {isAdmin && (
                      <Link to="/admin" className="dropdown-item" onClick={() => setProfileMenuOpen(false)}>
                        ⚙️ Admin Panel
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
            <Link to="/cart" className="cart-link">
              <span className="cart-icon">🛒</span>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
            <button className={`hamburger-btn ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
              <span className="hamburger-line" />
              <span className="hamburger-line" />
              <span className="hamburger-line" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && <div className="menu-overlay" onClick={() => setMenuOpen(false)} />}
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-header">
          <div className="header-logo-circle">
            <span className="header-logo-initials">AR</span>
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-text)' }}>AR Rahman Shopping</p>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>More Value in Every Visit</p>
          </div>
        </div>
        <nav className="mobile-nav">
          <Link to="/" className="mobile-nav-link">Home</Link>
          <Link to="/cart" className="mobile-nav-link">Cart {cartCount > 0 && `(${cartCount})`}</Link>
          {user ? (
            <>
              <div className="mobile-nav-divider" />
              <div className="mobile-user-info">
                <span className="profile-avatar">{(profile?.name || user.email || '?')[0].toUpperCase()}</span>
                <div>
                  <p className="mobile-user-name">{profile?.name || 'User'}</p>
                  <p className="mobile-user-email">{user.email}</p>
                </div>
              </div>
              {isAdmin && <Link to="/admin" className="mobile-nav-link">⚙️ Admin Panel</Link>}
              <button className="mobile-nav-link" onClick={handleSignOut}>↗ Sign Out</button>
            </>
          ) : (
            <>
              <div className="mobile-nav-divider" />
              <Link to="/login" className="mobile-nav-link">Sign In</Link>
            </>
          )}
        </nav>
      </div>
    </>
  );
}
