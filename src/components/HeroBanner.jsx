import { Link } from 'react-router';

export default function HeroBanner() {
  return (
    <>
      <style>{`
        .hero {
          padding: 80px 0 60px;
          background: #FFFFFF;
        }
        .hero-inner {
          max-width: var(--container-max);
          margin: 0 auto;
          padding: 0 var(--container-padding);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 60px;
        }
        .hero-content {
          max-width: 520px;
        }
        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          background: var(--color-primary-light);
          border-radius: var(--radius-full);
          color: var(--color-primary);
          font-size: 0.78rem;
          font-weight: 600;
          margin-bottom: 24px;
        }
        .hero-title {
          font-size: 3rem;
          font-weight: 800;
          color: var(--color-text);
          line-height: 1.08;
          letter-spacing: -0.03em;
          margin-bottom: 16px;
        }
        .hero-title-accent {
          color: var(--color-primary);
        }
        .hero-subtitle {
          font-size: 1.05rem;
          color: var(--color-text-secondary);
          line-height: 1.7;
          margin-bottom: 32px;
        }
        .hero-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }
        .hero-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 28px;
          background: var(--color-primary);
          color: #FFFFFF;
          font-weight: 600;
          font-size: 0.95rem;
          border-radius: var(--radius-sm);
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .hero-btn-primary:hover {
          background: var(--color-primary-hover);
          box-shadow: 0 2px 8px rgba(20, 107, 50, 0.2);
        }
        .hero-btn-secondary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          background: transparent;
          color: var(--color-text-secondary);
          font-weight: 500;
          font-size: 0.95rem;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .hero-btn-secondary:hover {
          border-color: #CBCBCB;
          color: var(--color-text);
        }
        .hero-visual {
          flex-shrink: 0;
          width: 400px;
          height: 340px;
          background: var(--color-bg-alt);
          border-radius: var(--radius-xl);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          position: relative;
        }
        .hero-visual-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          padding: 24px;
        }
        .hero-visual-item {
          width: 100%;
          aspect-ratio: 1;
          background: #FFFFFF;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.2rem;
          box-shadow: var(--shadow-sm);
        }
        .hero-stats {
          display: flex;
          gap: 40px;
          margin-top: 48px;
          padding-top: 32px;
          border-top: 1px solid var(--color-border);
        }
        .hero-stat-number {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--color-text);
          letter-spacing: -0.02em;
        }
        .hero-stat-label {
          font-size: 0.78rem;
          color: var(--color-text-muted);
          margin-top: 2px;
        }
        @media (max-width: 768px) {
          .hero { padding: 48px 0 32px; }
          .hero-inner { flex-direction: column; gap: 32px; }
          .hero-title { font-size: 2.2rem; }
          .hero-subtitle { font-size: 0.95rem; }
          .hero-visual { width: 100%; height: 240px; }
          .hero-stats { gap: 24px; }
          .hero-stat-number { font-size: 1.2rem; }
          .hero-actions { flex-direction: column; align-items: flex-start; }
        }
      `}</style>

      <section className="hero">
        <div className="hero-inner">
          <div className="hero-content">
            <div className="hero-badge">
              🏪 Perungalathur, Chennai
            </div>

            <h2 className="hero-title">
              Quality products,<br />
              <span className="hero-title-accent">great prices.</span>
            </h2>

            <p className="hero-subtitle">
              Your trusted neighbourhood store for dry fruits, stationeries, cosmetics, gifts, and more — all under one roof.
            </p>

            <div className="hero-actions">
              <a href="#categories" className="hero-btn-primary">
                Shop Now →
              </a>
              <a
                href="https://wa.me/916385119182?text=Hi%20AR%20Rahman%20Shopping!%20I%27d%20like%20to%20know%20about%20your%20products."
                target="_blank"
                rel="noopener noreferrer"
                className="hero-btn-secondary"
              >
                💬 WhatsApp
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <div className="hero-stat-number">8+</div>
                <div className="hero-stat-label">Categories</div>
              </div>
              <div>
                <div className="hero-stat-number">500+</div>
                <div className="hero-stat-label">Products</div>
              </div>
              <div>
                <div className="hero-stat-number">1000+</div>
                <div className="hero-stat-label">Happy Customers</div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-visual-content">
              <div className="hero-visual-item">🥜</div>
              <div className="hero-visual-item">✏️</div>
              <div className="hero-visual-item">🎁</div>
              <div className="hero-visual-item">💄</div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
