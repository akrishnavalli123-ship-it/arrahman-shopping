import { Link } from 'react-router';

export default function NotFound() {
  return (
    <>
      <style>{`
        .not-found-view {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: calc(var(--header-height) + 24px) 20px 48px;
        }
        .not-found-glass-card {
          max-width: 480px;
          width: 100%;
          background: rgba(255, 255, 255, 0.7);
          backdrop-filter: var(--glass-blur-heavy);
          border: 1.5px solid rgba(255, 255, 255, 0.95);
          border-radius: var(--radius-xl);
          padding: 48px 36px;
          text-align: center;
          box-shadow: 0 30px 70px -10px rgba(16, 117, 56, 0.15), inset 0 2px 2px rgba(255, 255, 255, 1);
        }
        .not-found-code {
          font-family: var(--font-heading);
          font-size: 6rem;
          font-weight: 800;
          line-height: 1;
          background: linear-gradient(135deg, #107538 0%, #D4901C 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 12px;
        }
      `}</style>
      <div className="not-found-view">
        <div className="not-found-glass-card">
          <div className="not-found-code">404</div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '8px' }}>Page Not Found</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '28px' }}>
            The page you are looking for might have been moved or does not exist.
          </p>
          <Link to="/" className="btn btn-primary btn-lg">
            🏠 Return to Storefront
          </Link>
        </div>
      </div>
    </>
  );
}
