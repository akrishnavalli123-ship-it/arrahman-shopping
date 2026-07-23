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
        .login-page {
          padding-top: var(--header-height);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-bg);
          padding: calc(var(--header-height) + 20px) 20px 40px;
        }
        .login-card {
          width: 100%;
          max-width: 400px;
          animation: fadeInUp 0.4s ease;
        }
        .login-header {
          text-align: center;
          margin-bottom: 32px;
        }
        .login-logo {
          width: 44px; height: 44px;
          border-radius: 10px;
          background: var(--color-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 16px;
        }
        .login-logo span {
          font-weight: 800;
          font-size: 0.9rem;
          color: #FFFFFF;
        }
        .login-header h1 {
          font-size: 1.4rem;
          font-weight: 700;
          color: var(--color-text);
          margin-bottom: 4px;
          letter-spacing: -0.02em;
        }
        .login-header p {
          font-size: 0.88rem;
          color: var(--color-text-muted);
        }
        .login-tabs {
          display: flex;
          border-bottom: 1px solid var(--color-border);
          margin-bottom: 24px;
        }
        .login-tab {
          flex: 1;
          padding: 10px;
          border: none;
          background: none;
          font-weight: 500;
          font-size: 0.9rem;
          cursor: pointer;
          color: var(--color-text-muted);
          border-bottom: 2px solid transparent;
          margin-bottom: -1px;
          transition: all 0.15s ease;
          font-family: var(--font-body);
        }
        .login-tab.active {
          color: var(--color-primary);
          border-bottom-color: var(--color-primary);
        }
        .login-form { display: flex; flex-direction: column; gap: 16px; }
        .login-form .form-group { margin-bottom: 0; }
        .login-error {
          padding: 10px 14px;
          background: #FEF2F2;
          border: 1px solid #FECACA;
          border-radius: var(--radius-sm);
          color: var(--color-danger);
          font-size: 0.85rem;
        }
        .login-success {
          padding: 10px 14px;
          background: var(--color-primary-light);
          border: 1px solid #BBF7D0;
          border-radius: var(--radius-sm);
          color: var(--color-primary);
          font-size: 0.85rem;
        }
        .login-submit {
          padding: 12px;
          font-size: 0.95rem;
          margin-top: 8px;
        }
        .login-footer {
          text-align: center;
          margin-top: 24px;
          font-size: 0.85rem;
          color: var(--color-text-muted);
        }
        .login-footer a {
          color: var(--color-text-secondary);
          text-decoration: none;
          transition: color 0.15s;
        }
        .login-footer a:hover { color: var(--color-primary); }
      `}</style>

      <div className="login-page">
        <div className="login-card">
          <div className="login-header">
            <div className="login-logo"><span>AR</span></div>
            <h1>Welcome back</h1>
            <p>Sign in to your account</p>
          </div>

          <div className="login-tabs">
            <button
              className={`login-tab ${!isSignUp ? 'active' : ''}`}
              onClick={() => { setIsSignUp(false); setError(''); setSuccess(''); }}
            >
              Sign In
            </button>
            <button
              className={`login-tab ${isSignUp ? 'active' : ''}`}
              onClick={() => { setIsSignUp(true); setError(''); setSuccess(''); }}
            >
              Create Account
            </button>
          </div>

          {error && <div className="login-error">{error}</div>}
          {success && <div className="login-success">{success}</div>}

          <form className="login-form" onSubmit={handleSubmit}>
            {isSignUp && (
              <>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98765 43210"
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignUp ? 'Create a password' : 'Enter password'}
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block login-submit"
              disabled={loading}
            >
              {loading
                ? (isSignUp ? 'Creating Account...' : 'Signing In...')
                : (isSignUp ? 'Create Account' : 'Sign In')
              }
            </button>
          </form>

          <div className="login-footer">
            <Link to="/">← Back to store</Link>
          </div>
        </div>
      </div>
    </>
  );
}
