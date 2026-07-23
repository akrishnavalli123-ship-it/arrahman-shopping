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
        .product-card {
          display: flex;
          flex-direction: column;
          background: #FFFFFF;
          border-radius: var(--radius-md);
          overflow: hidden;
          text-decoration: none;
          color: inherit;
          transition: box-shadow 0.2s ease, transform 0.2s ease;
        }
        .product-card:hover {
          box-shadow: var(--shadow-md);
          transform: translateY(-2px);
        }
        .product-card-image {
          aspect-ratio: 1;
          background: var(--color-bg-alt);
          overflow: hidden;
          position: relative;
        }
        .product-card-image img {
          width: 100%; height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        .product-card:hover .product-card-image img {
          transform: scale(1.03);
        }
        .product-card-placeholder {
          width: 100%; height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3rem;
          opacity: 0.35;
        }
        .product-card-badge {
          position: absolute;
          top: 10px; left: 10px;
          padding: 3px 10px;
          border-radius: var(--radius-full);
          font-size: 0.7rem;
          font-weight: 600;
        }
        .product-card-badge.out-of-stock {
          background: #FEE2E2;
          color: #991B1B;
        }
        .product-card-badge.low-stock {
          background: #FEF3C7;
          color: #92400E;
        }
        .product-card-body {
          padding: 14px 16px 16px;
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .product-card-name {
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--color-text);
          margin-bottom: 6px;
          line-height: 1.3;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          letter-spacing: -0.01em;
        }
        .product-card-price {
          font-weight: 700;
          font-size: 1rem;
          color: var(--color-primary);
          margin-bottom: 12px;
          letter-spacing: -0.01em;
        }
        .product-card-action {
          margin-top: auto;
          padding: 8px 0;
          background: transparent;
          border: 1px solid var(--color-border);
          color: var(--color-text);
          font-weight: 500;
          font-size: 0.82rem;
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: all 0.15s ease;
          font-family: var(--font-body);
          text-align: center;
        }
        .product-card-action:hover {
          background: var(--color-primary);
          border-color: var(--color-primary);
          color: #FFFFFF;
        }
        .product-card-action:disabled {
          opacity: 0.4;
          cursor: not-allowed;
          background: transparent;
          color: var(--color-text-muted);
        }
      `}</style>

      <Link to={`/product/${product.id}`} className="product-card">
        <div className="product-card-image">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} />
          ) : (
            <div className="product-card-placeholder">📦</div>
          )}
          {isOutOfStock && (
            <span className="product-card-badge out-of-stock">Out of stock</span>
          )}
          {product.stock_status === 'low_stock' && (
            <span className="product-card-badge low-stock">Low stock</span>
          )}
        </div>
        <div className="product-card-body">
          <div className="product-card-name">{product.name}</div>
          <div className="product-card-price">₹{Number(product.price).toFixed(2)}</div>
          <button
            className="product-card-action"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? 'Unavailable' : 'Add to Cart'}
          </button>
        </div>
      </Link>
    </>
  );
}
