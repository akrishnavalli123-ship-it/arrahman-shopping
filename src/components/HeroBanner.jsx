import { Link } from 'react-router';

export default function HeroBanner() {
  return (
    <>
      <style>{`
        .hero-section {
          padding: calc(var(--header-height) + 24px) 0 48px;
          position: relative;
        }
        .hero-glass-container {
          background: rgba(255, 255, 255, 0.58);
          backdrop-filter: var(--glass-blur-heavy);
          -webkit-backdrop-filter: var(--glass-blur-heavy);
          border: 1.5px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-xl);
          padding: 60px 48px;
          box-shadow: 0 30px 70px -15px rgba(16, 117, 56, 0.14), inset 0 2px 2px rgba(255, 255, 255, 1);
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 48px;
          align-items: center;
          position: relative;
          overflow: hidden;
        }
        .hero-glass-container::before {
          content: '';
          position: absolute;
          top: -80px; right: -80px;
          width: 320px; height: 320px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(212, 144, 28, 0.25) 0%, rgba(243, 196, 88, 0.08) 50%, transparent 70%);
          filter: blur(40px);
          pointer-events: none;
        }
        .hero-glass-container::after {
          content: '';
          position: absolute;
          bottom: -60px; left: -60px;
          width: 260px; height: 260px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(23, 147, 71, 0.2) 0%, rgba(16, 185, 129, 0.05) 50%, transparent 70%);
          filter: blur(35px);
          pointer-events: none;
        }
        .hero-content {
          position: relative;
          z-index: 2;
        }
        .hero-badge-capsule {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 18px;
          background: rgba(16, 117, 56, 0.1);
          border: 1px solid rgba(16, 117, 56, 0.25);
          border-radius: var(--radius-full);
          color: var(--color-primary);
          font-weight: 700;
          font-size: 0.82rem;
          margin-bottom: 20px;
          box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.8);
        }
        .hero-title {
          font-size: 3.2rem;
          font-weight: 800;
          color: var(--color-text);
          line-height: 1.08;
          letter-spacing: -0.04em;
          margin-bottom: 16px;
        }
        .hero-title-accent {
          background: linear-gradient(135deg, #107538 0%, #1ea852 50%, #D4901C 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          display: block;
        }
        .hero-subtitle {
          font-size: 1.08rem;
          color: var(--color-text-secondary);
          line-height: 1.7;
          margin-bottom: 32px;
          max-width: 480px;
        }
        .hero-cta-group {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .hero-stats-dock {
          display: flex;
          gap: 20px;
          margin-top: 36px;
          padding-top: 28px;
          border-top: 1px solid rgba(16, 117, 56, 0.12);
        }
        .hero-stat-pill {
          background: rgba(255, 255, 255, 0.65);
          backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.85);
          padding: 8px 18px;
          border-radius: var(--radius-md);
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.03), inset 0 1px 1px rgba(255, 255, 255, 0.9);
        }
        .hero-stat-num {
          font-family: var(--font-heading);
          font-size: 1.4rem;
          font-weight: 800;
          color: var(--color-primary);
          line-height: 1.1;
        }
        .hero-stat-label {
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--color-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        
        /* 3D Liquid Glass Stack Showcase (matches reference kit) */
        .hero-3d-showcase {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2;
        }
        .glass-layer-back {
          position: absolute;
          width: 280px;
          height: 320px;
          border-radius: var(--radius-xl);
          background: linear-gradient(135deg, rgba(212, 144, 28, 0.25) 0%, rgba(243, 196, 88, 0.1) 100%);
          border: 1.5px solid rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(16px);
          transform: rotate(-8deg) translateY(-10px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.06);
        }
        .glass-layer-main {
          position: relative;
          width: 320px;
          padding: 28px;
          border-radius: var(--radius-xl);
          background: rgba(255, 255, 255, 0.75);
          backdrop-filter: var(--glass-blur-heavy);
          border: 1.5px solid rgba(255, 255, 255, 0.95);
          box-shadow: 0 25px 60px -10px rgba(16, 117, 56, 0.2), inset 0 2px 2px rgba(255, 255, 255, 1);
          transform: rotate(3deg);
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .glass-layer-main:hover {
          transform: rotate(0deg) scale(1.03);
        }
        .showcase-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
        }
        .showcase-lens-icon {
          width: 46px; height: 46px;
          border-radius: var(--radius-full);
          background: var(--grad-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.4rem;
          color: white;
          box-shadow: 0 6px 18px rgba(16, 117, 56, 0.4), inset 0 1.5px 1.5px rgba(255, 255, 255, 0.8);
        }
        .showcase-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 20px;
        }
        .showcase-tile {
          background: rgba(255, 255, 255, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: var(--radius-md);
          padding: 14px;
          text-align: center;
          box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.9);
        }
        .showcase-tile-emoji { font-size: 1.8rem; margin-bottom: 4px; }
        .showcase-tile-name { font-size: 0.8rem; font-weight: 700; color: var(--color-text); }
        .showcase-pill-btn {
          width: 100%;
          padding: 10px;
          border-radius: var(--radius-full);
          background: var(--grad-accent);
          color: #1a160d;
          font-weight: 800;
          font-size: 0.88rem;
          text-align: center;
          display: block;
          box-shadow: var(--shadow-liquid-accent);
        }

        @media (max-width: 900px) {
          .hero-glass-container { grid-template-columns: 1fr; padding: 40px 24px; gap: 40px; }
          .hero-title { font-size: 2.4rem; }
          .hero-3d-showcase { display: none; }
          .hero-stats-dock { flex-wrap: wrap; }
        }
      `}</style>

      <section className="hero-section">
        <div className="container">
          <div className="hero-glass-container">
            <div className="hero-content">
              <div className="hero-badge-capsule">
                ✨ Premium Neighbourhood Retail Store · Chennai
              </div>

              <h1 className="hero-title">
                More Value in
                <span className="hero-title-accent">Every Visit.</span>
              </h1>

              <p className="hero-subtitle">
                Explore handpicked premium dry fruits, stationeries, fancy gifts, handbags, cosmetics, and household essentials in one luminous destination.
              </p>

              <div className="hero-cta-group">
                <a href="#categories" className="btn btn-primary btn-lg">
                  🛍️ Explore Catalog
                </a>
                <a
                  href="https://wa.me/918610241219?text=Hi%20AR%20Rahman%20Shopping!%20I%20would%20like%20to%20place%20an%20order."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-lg"
                >
                  💬 WhatsApp Order
                </a>
              </div>

              <div className="hero-stats-dock">
                <div className="hero-stat-pill">
                  <div className="hero-stat-num">8+</div>
                  <div className="hero-stat-label">Categories</div>
                </div>
                <div className="hero-stat-pill">
                  <div className="hero-stat-num">500+</div>
                  <div className="hero-stat-label">Quality Items</div>
                </div>
                <div className="hero-stat-pill">
                  <div className="hero-stat-num">1000+</div>
                  <div className="hero-stat-label">Happy Shoppers</div>
                </div>
              </div>
            </div>

            <div className="hero-3d-showcase">
              <div className="glass-layer-back" />
              <div className="glass-layer-main">
                <div className="showcase-header">
                  <div className="showcase-lens-icon">💎</div>
                  <span className="badge badge-accent">Featured</span>
                </div>
                <div className="showcase-grid">
                  <div className="showcase-tile">
                    <div className="showcase-tile-emoji">🥜</div>
                    <div className="showcase-tile-name">Dry Fruits</div>
                  </div>
                  <div className="showcase-tile">
                    <div className="showcase-tile-emoji">🎁</div>
                    <div className="showcase-tile-name">Gifts & Toys</div>
                  </div>
                  <div className="showcase-tile">
                    <div className="showcase-tile-emoji">💄</div>
                    <div className="showcase-tile-name">Cosmetics</div>
                  </div>
                  <div className="showcase-tile">
                    <div className="showcase-tile-emoji">👜</div>
                    <div className="showcase-tile-name">Hand Bags</div>
                  </div>
                </div>
                <a href="#categories" className="showcase-pill-btn">
                  Browse All Categories →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
