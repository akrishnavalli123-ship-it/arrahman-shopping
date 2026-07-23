import { Link } from 'react-router';

export default function NotFound() {
  return (
    <>
      <style>{`
        .not-found-page {
          padding-top: var(--header-height);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-bg);
          text-align: center;
          padding: calc(var(--header-height) + 20px) 20px 40px;
        }
        .not-found-content {
          animation: fadeInUp 0.5s ease;
        }
        .not-found-code {
          font-family: var(--font-heading);
          font-size: 8rem;
          font-weight: 800;
          color: var(--color-text);
          line-height: 1;
          margin-bottom: 12px;
          letter-spacing: -0.04em;
        }
        .not-found-title {
          font-family: var(--font-heading);
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 12px;
          color: var(--color-text);
        }
        .not-found-desc {
          color: var(--color-text-secondary);
          font-size: 1.1rem;
          margin-bottom: 32px;
          max-width: 400px;
        }
        .not-found-content .btn-primary {
          background: transparent;
          color: var(--color-primary);
          border: 1px solid var(--color-primary);
          border-radius: var(--radius-md);
          padding: 12px 24px;
          font-weight: 600;
          transition: background var(--transition-base), color var(--transition-base);
        }
        .not-found-content .btn-primary:hover {
          background: var(--color-primary);
          color: white;
        }
      `}</style>
      <div className="not-found-page">
        <div className="not-found-content">
          <div className="not-found-code">404</div>
          <h1 className="not-found-title">Page Not Found</h1>
          <p className="not-found-desc">
            Oops! The page you're looking for doesn't exist or has been moved.
          </p>
          <Link to="/" className="btn btn-primary btn-lg">🏠 Go Home</Link>
        </div>
      </div>
    </>
  );
}
