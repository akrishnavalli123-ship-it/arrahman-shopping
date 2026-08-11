import { Link } from 'react-router';

export default function Footer() {
  return (
    <>
      <style>{`
        .site-footer-wrapper {
          padding: 32px var(--container-padding) 24px;
          margin-top: 48px;
        }
        .footer-glass-capsule {
          max-width: var(--container-max);
          margin: 0 auto;
          background: rgba(255, 255, 255, 0.62);
          backdrop-filter: var(--glass-blur-heavy);
          -webkit-backdrop-filter: var(--glass-blur-heavy);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-xl);
          padding: 48px 40px 24px;
          box-shadow: 0 25px 60px -15px rgba(18, 50, 30, 0.1), inset 0 1.5px 2px rgba(255, 255, 255, 1);
        }
        .footer-grid {
          display: grid;
          grid-template-columns: 1.4fr 1fr 1fr;
          gap: 40px;
          margin-bottom: 36px;
        }
        .footer-brand-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .footer-brand-title {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--color-text);
          letter-spacing: -0.03em;
        }
        .footer-brand-tagline {
          font-size: 0.85rem;
          color: var(--color-primary);
          font-weight: 700;
        }
        .footer-address {
          font-size: 0.9rem;
          color: var(--color-text-secondary);
          line-height: 1.7;
        }
        .footer-section-heading {
          font-family: var(--font-heading);
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--color-text);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 16px;
        }
        .footer-contact-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .footer-contact-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          background: rgba(255, 255, 255, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: var(--radius-full);
          color: var(--color-text);
          font-size: 0.88rem;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s ease;
          width: fit-content;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }
        .footer-contact-pill:hover {
          background: rgba(255, 255, 255, 0.95);
          border-color: rgba(16, 117, 56, 0.3);
          color: var(--color-primary);
          transform: translateX(4px);
        }
        .footer-nav-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .footer-nav-link {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--color-text-secondary);
          text-decoration: none;
          transition: all 0.2s ease;
          width: fit-content;
        }
        .footer-nav-link:hover {
          color: var(--color-primary);
          transform: translateX(4px);
        }
        .footer-bottom-bar {
          border-top: 1px solid rgba(16, 117, 56, 0.12);
          padding-top: 20px;
          text-align: center;
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--color-text-muted);
        }

        @media (max-width: 768px) {
          .footer-grid { grid-template-columns: 1fr; gap: 32px; }
          .footer-glass-capsule { padding: 32px 20px 20px; }
        }
      `}</style>

      <footer className="site-footer-wrapper">
        <div className="footer-glass-capsule">
          <div className="footer-grid">
            <div className="footer-brand-section">
              <div className="footer-brand-title">AR Rahman Shopping</div>
              <div className="footer-brand-tagline">More Value in Every Visit</div>
              <div className="footer-address">
                <p>No. 28, Mudichur Road, Near Barathi Nagar Bus Stop,</p>
                <p>Old Perungalathur, Chennai - 63</p>
              </div>
            </div>

            <div>
              <div className="footer-section-heading">Contact & Ordering</div>
              <div className="footer-contact-list">
                <a href="tel:+916385119182" className="footer-contact-pill">
                  <span>📞 63851 19182</span>
                </a>
                <a href="tel:+919094058494" className="footer-contact-pill">
                  <span>📞 90940 58494</span>
                </a>
                <a href="tel:+918610241219" className="footer-contact-pill">
                  <span>📞 86102 41219</span>
                </a>
                <a
                  href="https://wa.me/916385119182?text=Hi%20AR%20Rahman%20Shopping!%20I%20have%20an%20enquiry."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-contact-pill"
                  style={{ background: 'rgba(37, 211, 102, 0.12)', color: '#166534', borderColor: 'rgba(37, 211, 102, 0.3)' }}
                >
                  <span>💬 Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            <div>
              <div className="footer-section-heading">Navigation</div>
              <div className="footer-nav-list">
                <Link to="/" className="footer-nav-link">Home Catalog</Link>
                <Link to="/cart" className="footer-nav-link">Shopping Cart</Link>
                <Link to="/login" className="footer-nav-link">Customer Portal</Link>
                <Link to="/admin" className="footer-nav-link">Admin Console</Link>
              </div>
            </div>
          </div>

          <div className="footer-bottom-bar">
            © {new Date().getFullYear()} AR Rahman Shopping · Designed with Liquid Glassmorphism
          </div>
        </div>
      </footer>

      <a
        href="https://wa.me/916385119182?text=Hi%20AR%20Rahman%20Shopping!%20I%20have%20an%20enquiry."
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-fab"
        aria-label="WhatsApp Support"
      >
        💬
      </a>
    </>
  );
}
