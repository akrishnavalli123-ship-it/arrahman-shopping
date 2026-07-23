import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, storePendingAction } = useAuth();
  const { addToCart, showToast } = useCart();

  const [product, setProduct] = useState(null);
  const [category, setCategory] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*, categories(*)')
        .eq('id', id)
        .single();

      if (error) throw error;
      setProduct(data);
      setCategory(data.categories);

      // Fetch related products from same category
      if (data.category_id) {
        const { data: related } = await supabase
          .from('products')
          .select('*')
          .eq('category_id', data.category_id)
          .neq('id', id)
          .limit(4);

        setRelatedProducts(related || []);
      }
    } catch (err) {
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      storePendingAction({
        type: 'add_to_cart',
        productId: product.id,
        returnTo: location.pathname,
      });
      navigate('/login', { state: { from: location } });
      return;
    }

    setAddingToCart(true);
    for (let i = 0; i < quantity; i++) {
      await addToCart(product.id, 1);
    }
    setAddingToCart(false);
  };

  const handleBuyNow = async () => {
    if (!user) {
      storePendingAction({
        type: 'buy_now',
        productId: product.id,
        returnTo: '/cart',
      });
      navigate('/login', { state: { from: location } });
      return;
    }

    setAddingToCart(true);
    const success = await addToCart(product.id, quantity);
    setAddingToCart(false);
    if (success) {
      navigate('/cart');
    }
  };

  if (loading) {
    return <div className="page-content"><LoadingSpinner fullPage /></div>;
  }

  if (!product) {
    return (
      <div className="page-content">
        <div className="empty-state" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span className="empty-state-icon">🔍</span>
          <h3>Product Not Found</h3>
          <p>This product doesn't exist or has been removed.</p>
          <Link to="/" className="btn btn-secondary" style={{ marginTop: '16px' }}>Back to Home</Link>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.stock_status === 'out_of_stock';
  const stockInfo = {
    in_stock: { label: 'In Stock', class: 'badge-success', icon: '✅' },
    low_stock: { label: 'Low Stock — Order Soon!', class: 'badge-warning', icon: '⚠️' },
    out_of_stock: { label: 'Out of Stock', class: 'badge-danger', icon: '❌' },
  };
  const stock = stockInfo[product.stock_status];

  return (
    <>
      <style>{`
        .product-detail-page {
          padding-top: var(--header-height);
          min-height: 100vh;
          background: var(--color-bg);
        }
        .product-detail-breadcrumb {
          padding: 24px 0;
          font-size: 0.85rem;
          color: var(--color-text-muted);
        }
        .product-detail-breadcrumb a {
          color: var(--color-text-secondary);
          text-decoration: none;
          transition: color var(--transition-base);
        }
        .product-detail-breadcrumb a:hover { color: var(--color-primary); }
        .product-detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 64px;
          padding-bottom: 80px;
        }
        .product-detail-image-wrap {
          position: relative;
          border-radius: var(--radius-lg);
          overflow: hidden;
          background: var(--color-bg-alt);
          aspect-ratio: 1;
          box-shadow: var(--shadow-sm);
        }
        .product-detail-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .product-detail-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 8rem;
          background: var(--color-bg-alt);
        }
        .product-detail-info {
          display: flex;
          flex-direction: column;
          gap: 24px;
          padding-top: 16px;
        }
        .product-detail-category {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: var(--color-primary-light);
          color: var(--color-primary);
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
          font-weight: 600;
          width: fit-content;
          text-decoration: none;
          transition: background var(--transition-base);
        }
        .product-detail-category:hover { background: #d1ebd9; }
        .product-detail-name {
          font-family: var(--font-heading);
          font-size: 2.5rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          color: var(--color-text);
          line-height: 1.1;
        }
        .product-detail-price {
          font-family: var(--font-heading);
          font-size: 2.5rem;
          font-weight: 800;
          color: var(--color-primary);
        }
        .product-detail-price-symbol { font-size: 1.5rem; font-weight: 600; margin-right: 4px; }
        .product-detail-stock {
          display: flex;
          align-items: center;
        }
        .product-detail-stock .badge {
          font-size: 0.8rem;
          padding: 4px 10px;
          border-radius: var(--radius-sm);
          font-weight: 500;
          border: 1px solid var(--color-border);
          background: var(--color-bg);
          color: var(--color-text-secondary);
        }
        .product-detail-stock .badge-success { color: var(--color-primary); border-color: var(--color-primary-light); background: var(--color-primary-light); }
        .product-detail-desc {
          font-size: 1.05rem;
          line-height: 1.7;
          color: var(--color-text-secondary);
        }
        .product-detail-quantity {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-top: 8px;
        }
        .product-detail-quantity label {
          font-weight: 600;
          color: var(--color-text);
          font-size: 0.95rem;
        }
        .quantity-controls {
          display: flex;
          align-items: center;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          overflow: hidden;
          background: var(--color-bg);
        }
        .quantity-btn {
          width: 36px;
          height: 36px;
          background: transparent;
          color: var(--color-text);
          border: none;
          font-size: 1.2rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background var(--transition-base);
        }
        .quantity-btn:hover { background: var(--color-bg-alt); }
        .quantity-value {
          width: 48px;
          text-align: center;
          font-weight: 600;
          font-size: 1rem;
          color: var(--color-text);
          border: none;
          background: transparent;
        }
        .product-detail-actions {
          display: flex;
          gap: 16px;
          margin-top: 16px;
        }
        .product-detail-actions .btn {
          flex: 1;
          padding: 16px 24px;
          font-size: 1rem;
          font-weight: 600;
          border-radius: var(--radius-md);
        }
        .product-detail-actions .btn-primary {
          background: var(--color-primary);
          color: #fff;
          border: none;
        }
        .product-detail-actions .btn-primary:hover { background: var(--color-primary-hover); }
        .product-detail-actions .btn-secondary {
          background: transparent;
          color: var(--color-text);
          border: 1px solid var(--color-border);
        }
        .product-detail-actions .btn-secondary:hover { background: var(--color-bg-alt); }
        .related-section {
          padding: 64px 0;
          border-top: 1px solid var(--color-border);
        }
        .related-title {
          font-family: var(--font-heading);
          font-size: 1.75rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          color: var(--color-text);
          margin-bottom: 32px;
        }
        .related-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }
        .empty-state {
          padding: 80px 20px;
          text-align: center;
          background: var(--color-bg);
        }
        @media (max-width: 768px) {
          .product-detail-grid { grid-template-columns: 1fr; gap: 32px; }
          .product-detail-name { font-size: 2rem; }
          .product-detail-price { font-size: 2rem; }
          .product-detail-actions { flex-direction: column; }
          .related-grid { grid-template-columns: repeat(2, 1fr); gap: 16px; }
        }
      `}</style>

      <div className="product-detail-page">
        <div className="container">
          <div className="product-detail-breadcrumb">
            <Link to="/">Home</Link>
            {' / '}
            {category && <Link to={`/category/${category.id}`}>{category.name}</Link>}
            {' / '}
            {product.name}
          </div>

          <div className="product-detail-grid">
            {/* Image */}
            <div className="product-detail-image-wrap">
              {product.image_url ? (
                <img src={product.image_url} alt={product.name} className="product-detail-image" />
              ) : (
                <div className="product-detail-placeholder">📦</div>
              )}
            </div>

            {/* Info */}
            <div className="product-detail-info">
              {category && (
                <Link to={`/category/${category.id}`} className="product-detail-category">
                  📁 {category.name}
                </Link>
              )}

              <h1 className="product-detail-name">{product.name}</h1>

              <div className="product-detail-price">
                <span className="product-detail-price-symbol">₹</span>
                {Number(product.price).toFixed(2)}
              </div>

              <div className="product-detail-stock">
                <span className={`badge ${stock.class}`}>
                  {stock.icon} {stock.label}
                </span>
              </div>

              {product.description && (
                <p className="product-detail-desc">{product.description}</p>
              )}

              {!isOutOfStock && (
                <div className="product-detail-quantity">
                  <label>Quantity:</label>
                  <div className="quantity-controls">
                    <button
                      className="quantity-btn"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    >−</button>
                    <span className="quantity-value">{quantity}</span>
                    <button
                      className="quantity-btn"
                      onClick={() => setQuantity(quantity + 1)}
                    >+</button>
                  </div>
                </div>
              )}

              <div className="product-detail-actions">
                <button
                  className="btn btn-primary btn-lg"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock || addingToCart}
                >
                  {addingToCart ? 'Adding...' : isOutOfStock ? 'Out of Stock' : '🛒 Add to Cart'}
                </button>
                <button
                  className="btn btn-secondary btn-lg"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock || addingToCart}
                >
                  ⚡ Buy Now
                </button>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="related-section">
              <h2 className="related-title">More from {category?.name}</h2>
              <div className="related-grid">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
