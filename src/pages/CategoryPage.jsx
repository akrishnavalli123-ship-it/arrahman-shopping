import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function CategoryPage() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('featured');
  const [stockFilter, setStockFilter] = useState('all');

  useEffect(() => {
    fetchCategoryAndProducts();
  }, [id]);

  const fetchCategoryAndProducts = async () => {
    try {
      setLoading(true);
      
      // Fetch category doc
      const catSnap = await getDoc(doc(db, 'categories', id));
      if (catSnap.exists()) {
        setCategory({ id: catSnap.id, ...catSnap.data() });
      }

      // Fetch products in category
      const prodQuery = query(collection(db, 'products'), where('category_id', '==', id));
      const prodSnap = await getDocs(prodQuery);
      
      const fetchedProducts = prodSnap.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      setProducts(fetchedProducts);
    } catch (err) {
      console.error('Error fetching category/products:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(p => {
    if (stockFilter === 'in_stock') return p.stock_status === 'in_stock';
    if (stockFilter === 'low_stock') return p.stock_status === 'low_stock';
    return true;
  }).sort((a, b) => {
    if (sortBy === 'price_asc') return a.price - b.price;
    if (sortBy === 'price_desc') return b.price - a.price;
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    // Sort by created_at timestamp
    const timeA = a.created_at?.seconds || new Date(a.created_at).getTime() || 0;
    const timeB = b.created_at?.seconds || new Date(b.created_at).getTime() || 0;
    return timeB - timeA;
  });

  if (loading) {
    return <div className="page-content"><LoadingSpinner fullPage /></div>;
  }

  return (
    <>
      <style>{`
        .category-view {
          padding-top: calc(var(--header-height) + 16px);
          min-height: 100vh;
        }
        .category-hero-glass {
          background: rgba(255, 255, 255, 0.65);
          backdrop-filter: var(--glass-blur-heavy);
          -webkit-backdrop-filter: var(--glass-blur-heavy);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-xl);
          padding: 36px 40px;
          margin-bottom: 32px;
          box-shadow: 0 20px 45px -10px rgba(16, 117, 56, 0.1), inset 0 1.5px 2px rgba(255, 255, 255, 1);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 20px;
        }
        .cat-hero-left {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .cat-lens-avatar {
          width: 64px; height: 64px;
          border-radius: var(--radius-full);
          background: var(--grad-primary);
          border: 2px solid rgba(255, 255, 255, 0.9);
          box-shadow: 0 10px 25px rgba(16, 117, 56, 0.35), inset 0 2px 2px rgba(255, 255, 255, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          color: white;
        }
        .cat-title {
          font-size: 2rem;
          font-weight: 800;
          color: var(--color-text);
          letter-spacing: -0.03em;
        }
        .cat-breadcrumb {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--color-text-muted);
          margin-bottom: 4px;
        }
        .cat-breadcrumb a { color: var(--color-primary); }
        .filter-glass-bar {
          background: rgba(255, 255, 255, 0.58);
          backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: var(--radius-full);
          padding: 10px 24px;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.03), inset 0 1px 1px rgba(255, 255, 255, 0.9);
          flex-wrap: wrap;
          gap: 16px;
        }
        .filter-group {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .glass-select {
          background: rgba(255, 255, 255, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: var(--radius-full);
          padding: 8px 18px;
          font-weight: 600;
          font-size: 0.88rem;
          color: var(--color-text);
          cursor: pointer;
          width: auto;
          box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        }
        .products-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }

        @media (max-width: 1024px) {
          .products-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 720px) {
          .products-grid { grid-template-columns: repeat(2, 1fr); gap: 14px; }
          .category-hero-glass { padding: 24px 20px; }
          .cat-title { font-size: 1.5rem; }
          .filter-glass-bar { border-radius: var(--radius-md); }
        }
      `}</style>

      <div className="category-view">
        <div className="container">
          <div className="category-hero-glass">
            <div className="cat-hero-left">
              <div className="cat-lens-avatar">
                {category?.image_url ? (
                  <img src={category.image_url} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                ) : (
                  <span>🏷️</span>
                )}
              </div>
              <div>
                <div className="cat-breadcrumb">
                  <Link to="/">Home</Link> &gt; {category?.name || 'Category'}
                </div>
                <h1 className="cat-title">{category?.name || 'Products'}</h1>
              </div>
            </div>
            <div className="glass-pill">
              <span>📦 {filteredProducts.length} Items Available</span>
            </div>
          </div>

          <div className="filter-glass-bar">
            <div className="filter-group">
              <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>Filters:</span>
              <select className="glass-select" value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
                <option value="all">All Availability</option>
                <option value="in_stock">In Stock Only</option>
                <option value="low_stock">Low Stock</option>
              </select>
            </div>

            <div className="filter-group">
              <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>Sort by:</span>
              <select className="glass-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="featured">✨ Newest First</option>
                <option value="price_asc">💵 Price: Low to High</option>
                <option value="price_desc">💎 Price: High to Low</option>
                <option value="name">🔤 Name: A to Z</option>
              </select>
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="products-grid">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="glass-panel empty-state">
              <span className="empty-state-icon">🛍️</span>
              <h3>No Products Found</h3>
              <p>Try clearing your filters or check back later.</p>
              <Link to="/" className="btn btn-primary" style={{ marginTop: '16px' }}>← Back to All Categories</Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
