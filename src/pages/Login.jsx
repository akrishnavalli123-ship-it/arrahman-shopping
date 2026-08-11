import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signIn, signUp, consumePendingAction } = useAuth();
  const { addToCart } = useCart();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      handlePostLogin();
    }
  }, [user]);

  const handlePostLogin = async () => {
    const pendingAction = consumePendingAction();

    if (pendingAction) {
      if (pendingAction.type === 'add_to_cart') {
        await addToCart(pendingAction.productId);
        navigate(pendingAction.returnTo || '/', { replace: true });
        return;
      }
      if (pendingAction.type === 'buy_now') {
        await addToCart(pendingAction.productId);
        navigate('/cart', { replace: true });
        return;
      }
    }

    const from = location.state?.from?.pathname || '/';
    navigate(from, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (!name.trim()) {
          setError('Please enter your name');
          setLoading(false);
          return;
        }
        const { error: signUpError } = await signUp(email, password, name, phone);
        if (signUpError) {
          setError(signUpError.message);
        } else {
          setSuccess('Account created! Check your email to confirm, then log in.');
          setIsSignUp(false);
        }
      } else {
        const { error: signInError } = await signIn(email, password);
        if (signInError) {
          setError(signInError.message);
        }
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        .login-view {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: calc(var(--header-height) + 32px) 20px 48px;
          position: relative;
        }
        .login-glass-card {
          width: 100%;
          max-width: 440px;
          background: rgba(255, 255, 255, 0.72);
          backdrop-filter: var(--glass-blur-heavy);
          -webkit-backdrop-filter: var(--glass-blur-heavy);
          border: 1.5px solid rgba(255, 255, 255, 0.95);
          border-radius: var(--radius-xl);
          padding: 40px 36px;
          box-shadow: 0 30px 70px -10px rgba(16, 117, 56, 0.18), inset 0 2px 2px rgba(255, 255, 255, 1);
          animation: scaleUp 0.35s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
          overflow: hidden;
        }
        .login-glass-card::before {
          content: '';
          position: absolute;
          top: -60px; right: -60px;
          width: 200px; height: 200px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(212, 144, 28, 0.25) 0%, transparent 70%);
          filter: blur(30px);
          pointer-events: none;
        }
        .login-header-zone {
          text-align: center;
          margin-bottom: 28px;
          position: relative;
          z-index: 2;
        }
        .login-lens-avatar {
          width: 54px; height: 54px;
          border-radius: var(--radius-full);
          background: var(--grad-primary);
          border: 2px solid rgba(255, 255, 255, 0.85);
          box-shadow: 0 8px 20px rgba(16, 117, 56, 0.35), inset 0 2px 2px rgba(255, 255, 255, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 14px;
          color: white;
          font-family: var(--font-heading);
          font-weight: 800;
          font-size: 1.2rem;
        }
        .login-title {
          font-size: 1.6rem;
          font-weight: 800;
          color: var(--color-text);
          letter-spacing: -0.03em;
        }
        .login-subtitle {
          font-size: 0.88rem;
          color: var(--color-text-secondary);
          margin-top: 4px;
        }
        
        /* 3D Glass Tab Switcher (matches reference image) */
        .glass-tab-dock {
          display: flex;
          background: rgba(255, 255, 255, 0.55);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-full);
          padding: 4px;
          margin-bottom: 28px;
          box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.04);
          position: relative;
        }
        .glass-tab-btn {
          flex: 1;
          padding: 9px;
          border: none;
          background: transparent;
          font-weight: 700;
          font-size: 0.88rem;
          cursor: pointer;
          color: var(--color-text-secondary);
          border-radius: var(--radius-full);
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          font-family: var(--font-heading);
        }
        .glass-tab-btn.active {
          color: #FFFFFF;
          background: var(--grad-primary);
          box-shadow: 0 4px 15px rgba(16, 117, 56, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.7);
        }
        .login-form-stack {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .form-group-glass {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .form-group-glass label {
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--color-text);
        }
        .login-footer-nav {
          text-align: center;
          margin-top: 24px;
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--color-text-muted);
        }
        .login-footer-nav a {
          color: var(--color-primary);
        }
      `}</style>

      <div className="login-view">
        <div className="login-glass-card">
          <div className="login-header-zone">
            <div className="login-lens-avatar">AR</div>
            <h1 className="login-title">{isSignUp ? 'Join AR Rahman' : 'Welcome Back'}</h1>
            <p className="login-subtitle">
              {isSignUp ? 'Create your store account in seconds' : 'Sign in to access your orders and profile'}
            </p>
          </div>

          <div className="glass-tab-dock">
            <button
              className={`glass-tab-btn ${!isSignUp ? 'active' : ''}`}
              onClick={() => { setIsSignUp(false); setError(''); setSuccess(''); }}
            >
              Sign In
            </button>
            <button
              className={`glass-tab-btn ${isSignUp ? 'active' : ''}`}
              onClick={() => { setIsSignUp(true); setError(''); setSuccess(''); }}
            >
              Create Account
            </button>
          </div>

          {error && <div className="badge badge-danger" style={{ width: '100%', padding: '10px 14px', marginBottom: '16px', borderRadius: 'var(--radius-md)' }}>⚠️ {error}</div>}
          {success && <div className="badge badge-success" style={{ width: '100%', padding: '10px 14px', marginBottom: '16px', borderRadius: 'var(--radius-md)' }}>✓ {success}</div>}

          <form className="login-form-stack" onSubmit={handleSubmit}>
            {isSignUp && (
              <>
                <div className="form-group-glass">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    required
                  />
                </div>
                <div className="form-group-glass">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 98765 43210"
                  />
                </div>
              </>
            )}

            <div className="form-group-glass">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-group-glass">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignUp ? 'Create a secure password' : 'Enter your password'}
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={loading}
              style={{ marginTop: '8px' }}
            >
              {loading
                ? (isSignUp ? 'Creating Account...' : 'Signing In...')
                : (isSignUp ? '✨ Create Account' : '🚀 Sign In')
              }
            </button>
          </form>

          <div className="login-footer-nav">
            <Link to="/">← Back to Storefront</Link>
          </div>
        </div>
      </div>
    </>
  );
}
