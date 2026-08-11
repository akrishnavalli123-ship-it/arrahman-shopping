import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { user, setPendingAction } = useAuth();
  const { addToCart } = useCart();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      setPendingAction({
        type: 'add_to_cart',
        productId: product.id,
        returnTo: window.location.pathname,
      });
      window.location.href = '/login';
      return;
    }

    await addToCart(product.id);
  };

  const isOutOfStock = product.stock_status === 'out_of_stock';

  return (
    <>
      <style>{`
        .product-glass-card {
          display: flex;
          flex-direction: column;
          background: rgba(255, 255, 255, 0.65);
          backdrop-filter: var(--glass-blur);
          -webkit-backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-lg);
          overflow: hidden;
          text-decoration: none;
          color: inherit;
          box-shadow: 0 15px 35px -10px rgba(18, 50, 30, 0.08), inset 0 1.5px 1.5px rgba(255, 255, 255, 1);
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
        }
        .product-glass-card:hover {
          transform: translateY(-6px);
          background: rgba(255, 255, 255, 0.88);
          border-color: rgba(16, 117, 56, 0.25);
          box-shadow: 0 25px 50px -10px rgba(16, 117, 56, 0.18), inset 0 1.5px 2px rgba(255, 255, 255, 1);
        }
        .product-glass-image-wrap {
          aspect-ratio: 1;
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(240, 246, 242, 0.5) 100%);
          overflow: hidden;
          position: relative;
          border-bottom: 1px solid rgba(255, 255, 255, 0.6);
        }
        .product-glass-image-wrap img {
          width: 100%; height: 100%;
          object-fit: cover;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .product-glass-card:hover .product-glass-image-wrap img {
          transform: scale(1.06);
        }
        .product-glass-placeholder {
          width: 100%; height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3.5rem;
          opacity: 0.35;
        }
        .product-liquid-badge {
          position: absolute;
          top: 12px; left: 12px;
          padding: 4px 12px;
          border-radius: var(--radius-full);
          font-size: 0.72rem;
          font-weight: 700;
          backdrop-filter: blur(12px);
        }
        .product-liquid-badge.out-of-stock {
          background: rgba(220, 38, 38, 0.18);
          color: #B91C1C;
          border: 1px solid rgba(220, 38, 38, 0.4);
        }
        .product-liquid-badge.low-stock {
          background: rgba(212, 144, 28, 0.2);
          color: #8C5504;
          border: 1px solid rgba(212, 144, 28, 0.45);
        }
        .product-glass-body {
          padding: 18px 20px 20px;
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .product-glass-name {
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 0.98rem;
          color: var(--color-text);
          margin-bottom: 8px;
          line-height: 1.35;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          letter-spacing: -0.02em;
        }
        .product-glass-price {
          font-family: var(--font-heading);
          font-weight: 800;
          font-size: 1.25rem;
          color: var(--color-primary);
          margin-bottom: 16px;
          letter-spacing: -0.02em;
        }
        .btn-liquid-add {
          margin-top: auto;
          width: 100%;
          padding: 10px 16px;
          background: var(--grad-primary);
          color: #FFFFFF;
          border: 1px solid rgba(255, 255, 255, 0.4);
          font-weight: 700;
          font-size: 0.88rem;
          border-radius: var(--radius-full);
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          font-family: var(--font-heading);
          text-align: center;
          box-shadow: var(--shadow-liquid-btn);
          position: relative;
          overflow: hidden;
        }
        .btn-liquid-add::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 45%;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 100%);
          border-radius: var(--radius-full) var(--radius-full) 0 0;
          pointer-events: none;
        }
        .btn-liquid-add:hover {
          background: var(--grad-primary-hover);
          transform: translateY(-2px);
          box-shadow: 0 12px 28px -4px rgba(16, 117, 56, 0.6), inset 0 1.5px 2px rgba(255, 255, 255, 1);
        }
        .btn-liquid-add:disabled {
          background: rgba(18, 26, 21, 0.15);
          box-shadow: none;
          cursor: not-allowed;
          color: var(--color-text-muted);
          border-color: transparent;
        }
      `}</style>

      <Link to={`/product/${product.id}`} className="product-glass-card">
        <div className="product-glass-image-wrap">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} />
          ) : (
            <div className="product-glass-placeholder">📦</div>
          )}
          {isOutOfStock && (
            <span className="product-liquid-badge out-of-stock">Out of stock</span>
          )}
          {product.stock_status === 'low_stock' && (
            <span className="product-liquid-badge low-stock">Low stock</span>
          )}
        </div>
        <div className="product-glass-body">
          <div className="product-glass-name">{product.name}</div>
          <div className="product-glass-price">₹{Number(product.price).toFixed(2)}</div>
          <button
            className="btn-liquid-add"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? 'Unavailable' : '🛍️ Add to Cart'}
          </button>
        </div>
      </Link>
    </>
  );
}
