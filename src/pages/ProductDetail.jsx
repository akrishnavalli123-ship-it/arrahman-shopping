import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, getDocs, query, where, limit } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    fetchProductAndRelated();
    setQuantity(1);
  }, [id]);

  const fetchProductAndRelated = async () => {
    try {
      setLoading(true);
      
      // Fetch product document
      const prodSnap = await getDoc(doc(db, 'products', id));
      if (!prodSnap.exists()) {
        setProduct(null);
        setLoading(false);
        return;
      }

      const prodData = { id: prodSnap.id, ...prodSnap.data() };

      // Fetch category document
      if (prodData.category_id) {
        const catSnap = await getDoc(doc(db, 'categories', prodData.category_id));
        if (catSnap.exists()) {
          prodData.categories = { id: catSnap.id, ...catSnap.data() };
        }
      }

      setProduct(prodData);

      // Fetch related products
      if (prodData.category_id) {
        const relatedQuery = query(
          collection(db, 'products'),
          where('category_id', '==', prodData.category_id),
          limit(5)
        );
        const relatedSnap = await getDocs(relatedQuery);
        const relatedList = relatedSnap.docs
          .map(docSnap => ({ id: docSnap.id, ...docSnap.data() }))
          .filter(p => p.id !== id)
          .slice(0, 4);

        setRelatedProducts(relatedList);
      }
    } catch (err) {
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    setAddingToCart(true);
    await addToCart(product.id, quantity, product);
    setAddingToCart(false);
  };

  const handleBuyNow = async () => {
    if (!product) return;
    setAddingToCart(true);
    await addToCart(product.id, quantity, product);
    setAddingToCart(false);
    navigate('/cart');
  };

  if (loading) {
    return <div className="page-content"><LoadingSpinner fullPage /></div>;
  }

  if (!product) {
    return (
      <div className="page-content">
        <div className="container">
          <div className="glass-panel empty-state">
            <span className="empty-state-icon">⚠️</span>
            <h3>Product Not Found</h3>
            <p>The product you are looking for does not exist or has been removed.</p>
            <Link to="/" className="btn btn-primary" style={{ marginTop: '16px' }}>← Back to Store</Link>
          </div>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.stock_status === 'out_of_stock';

  return (
    <>
      <style>{`
        .product-detail-view {
          padding-top: calc(var(--header-height) + 16px);
          min-height: 100vh;
        }
        .detail-glass-container {
          background: rgba(255, 255, 255, 0.65);
          backdrop-filter: var(--glass-blur-heavy);
          -webkit-backdrop-filter: var(--glass-blur-heavy);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-xl);
          padding: 48px;
          box-shadow: 0 30px 70px -15px rgba(16, 117, 56, 0.12), inset 0 2px 2px rgba(255, 255, 255, 1);
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 48px;
          margin-bottom: 48px;
        }
        .detail-image-glass-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0%, rgba(240, 246, 242, 0.5) 100%);
          border: 1.5px solid rgba(255, 255, 255, 0.95);
          border-radius: var(--radius-lg);
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          box-shadow: 0 15px 35px rgba(0,0,0,0.04), inset 0 1.5px 2px rgba(255,255,255,1);
        }
        .detail-image-glass-card img {
          width: 100%; height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .detail-image-glass-card:hover img {
          transform: scale(1.05);
        }
        .detail-info-pane {
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .detail-breadcrumb {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--color-text-muted);
          margin-bottom: 12px;
        }
        .detail-breadcrumb a { color: var(--color-primary); }
        .detail-title {
          font-size: 2.4rem;
          font-weight: 800;
          color: var(--color-text);
          line-height: 1.15;
          letter-spacing: -0.03em;
          margin-bottom: 12px;
        }
        .detail-price-dock {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
        }
        .detail-price {
          font-family: var(--font-heading);
          font-size: 2.2rem;
          font-weight: 800;
          color: var(--color-primary);
          letter-spacing: -0.03em;
        }
        .detail-description {
          font-size: 1rem;
          color: var(--color-text-secondary);
          line-height: 1.7;
          margin-bottom: 32px;
          background: rgba(255, 255, 255, 0.5);
          padding: 20px;
          border-radius: var(--radius-md);
          border: 1px solid rgba(255, 255, 255, 0.8);
        }
        .qty-liquid-dock {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 32px;
        }
        .qty-pill-controls {
          display: inline-flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.7);
          border: 1.5px solid rgba(255, 255, 255, 0.95);
          border-radius: var(--radius-full);
          padding: 4px 8px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.03), inset 0 1px 1px rgba(255, 255, 255, 1);
        }
        .qty-glass-btn {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 1.1rem;
          color: var(--color-text);
          transition: all 0.2s ease;
        }
        .qty-glass-btn:hover:not(:disabled) {
          background: var(--color-primary);
          color: white;
          transform: scale(1.08);
        }
        .qty-glass-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }
        .qty-value-label {
          width: 48px;
          text-align: center;
          font-family: var(--font-heading);
          font-weight: 800;
          font-size: 1.1rem;
          color: var(--color-text);
        }
        .detail-action-group {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }

        @media (max-width: 900px) {
          .detail-glass-container { grid-template-columns: 1fr; padding: 28px 20px; gap: 32px; }
          .detail-title { font-size: 1.8rem; }
          .detail-price { font-size: 1.8rem; }
        }
      `}</style>

      <div className="product-detail-view">
        <div className="container">
          <div className="detail-glass-container">
            <div className="detail-image-glass-card">
              {product.image_url ? (
                <img src={product.image_url} alt={product.name} />
              ) : (
                <span style={{ fontSize: '6rem', opacity: 0.4 }}>📦</span>
              )}
            </div>

            <div className="detail-info-pane">
              <div className="detail-breadcrumb">
                <Link to="/">Home</Link> &gt;{' '}
                <Link to={`/category/${product.categories?.id}`}>
                  {product.categories?.name || 'Category'}
                </Link>
              </div>

              <h1 className="detail-title">{product.name}</h1>

              <div className="detail-price-dock">
                <span className="detail-price">₹{Number(product.price).toFixed(2)}</span>
                {isOutOfStock ? (
                  <span className="badge badge-danger">Out of Stock</span>
                ) : product.stock_status === 'low_stock' ? (
                  <span className="badge badge-warning">Low Stock</span>
                ) : (
                  <span className="badge badge-success">✓ In Stock</span>
                )}
              </div>

              <div className="detail-description">
                {product.description || 'Premium quality product from AR Rahman Shopping. Freshly stocked and available for store pickup or local Chennai delivery.'}
              </div>

              {!isOutOfStock && (
                <div className="qty-liquid-dock">
                  <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Quantity:</span>
                  <div className="qty-pill-controls">
                    <button
                      className="qty-glass-btn"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      −
                    </button>
                    <span className="qty-value-label">{quantity}</span>
                    <button
                      className="qty-glass-btn"
                      onClick={() => setQuantity(quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <div className="detail-action-group">
                <button
                  className="btn btn-primary btn-lg"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock || addingToCart}
                  style={{ flex: 1 }}
                >
                  {addingToCart ? 'Adding...' : isOutOfStock ? 'Sold Out' : '🛍️ Add to Cart'}
                </button>
                <button
                  className="btn btn-accent btn-lg"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock || addingToCart}
                  style={{ flex: 1 }}
                >
                  ⚡ Buy Now
                </button>
              </div>
            </div>
          </div>

          {relatedProducts.length > 0 && (
            <div style={{ marginTop: '48px' }}>
              <div className="glass-pill" style={{ marginBottom: '24px', padding: '8px 20px' }}>
                <span>✨ More from {product.categories?.name}</span>
              </div>
              <div className="products-grid">
                {relatedProducts.map(p => (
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
