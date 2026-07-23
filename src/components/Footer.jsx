import { Link } from 'react-router';

export default function Footer() {
  return (
    <>
      <style>{`
        .site-footer {
          background: var(--color-bg-alt);
          border-top: 1px solid var(--color-border);
          padding: 48px 0 0;
        }
        .footer-inner {
          max-width: var(--container-max);
          margin: 0 auto;
          padding: 0 var(--container-padding);
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr;
          gap: 40px;
        }
        .footer-section h3 {
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--color-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 16px;
        }
        .footer-brand-name {
          font-size: 1rem;
          font-weight: 700;
          color: var(--color-text);
          margin-bottom: 4px;
          letter-spacing: -0.01em;
        }
        .footer-tagline {
          font-size: 0.82rem;
          color: var(--color-text-muted);
          margin-bottom: 16px;
        }
        .footer-address {
          font-size: 0.88rem;
          line-height: 1.7;
          color: var(--color-text-secondary);
        }
        .footer-contact-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 0;
          font-size: 0.88rem;
          color: var(--color-text-secondary);
          text-decoration: none;
          transition: color 0.15s;
        }
        .footer-contact-item:hover { color: var(--color-primary); }
        .footer-contact-icon { font-size: 1rem; width: 20px; text-align: center; }
        .footer-whatsapp-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 12px;
          padding: 8px 18px;
          background: #FFFFFF;
          border: 1px solid var(--color-border);
          color: var(--color-text);
          border-radius: var(--radius-sm);
          font-weight: 500;
          font-size: 0.85rem;
          text-decoration: none;
          transition: all 0.15s ease;
        }
        .footer-whatsapp-btn:hover {
          border-color: #25D366;
          color: #25D366;
        }
        .footer-links a {
          display: block;
          padding: 5px 0;
          color: var(--color-text-secondary);
          text-decoration: none;
          font-size: 0.88rem;
          transition: color 0.15s;
        }
        .footer-links a:hover { color: var(--color-primary); }
        .footer-bottom {
          border-top: 1px solid var(--color-border);
          margin-top: 40px;
          padding: 16px var(--container-padding);
          text-align: center;
          font-size: 0.78rem;
          color: var(--color-text-muted);
        }
        @media (max-width: 768px) {
          .footer-inner { grid-template-columns: 1fr; gap: 32px; }
        }
      `}</style>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-section">
            <div className="footer-brand-name">AR Rahman Shopping</div>
            <p className="footer-tagline">More Value in Every Visit</p>
            <div className="footer-address">
              <p>No. 28, Mudichur Road,</p>
              <p>Near Barathi Nagar Bus Stop,</p>
              <p>Old Perungalathur, Chennai - 63</p>
            </div>
          </div>

          <div className="footer-section">
            <h3>Contact</h3>
            <a href="tel:+916385119182" className="footer-contact-item">
              <span className="footer-contact-icon">📞</span>
              63851 19182
            </a>
            <a href="tel:+919094058494" className="footer-contact-item">
              <span className="footer-contact-icon">📞</span>
              90940 58494
            </a>
            <a href="tel:+918610241219" className="footer-contact-item">
              <span className="footer-contact-icon">📞</span>
              86102 41219
            </a>
            <a
              href="https://wa.me/916385119182?text=Hi%20AR%20Rahman%20Shopping!%20I%20have%20a%20query."
              target="_blank"
              rel="noopener noreferrer"
              className="footer-whatsapp-btn"
            >
              💬 WhatsApp Us
            </a>
          </div>

          <div className="footer-section">
            <h3>Quick Links</h3>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/cart">My Cart</Link>
              <Link to="/login">Sign In</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} AR Rahman Shopping · Chennai
        </div>
      </footer>

      <a
        href="https://wa.me/916385119182?text=Hi%20AR%20Rahman%20Shopping!%20I%20have%20a%20query."
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-fab"
        aria-label="Chat on WhatsApp"
      >
        💬
      </a>
    </>
  );
}
