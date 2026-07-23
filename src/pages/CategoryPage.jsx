import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { supabase } from '../lib/supabase';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function CategoryPage() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('created_at');
  const [filterStock, setFilterStock] = useState('all');

  useEffect(() => {
    fetchCategoryAndProducts();
  }, [id]);

  const fetchCategoryAndProducts = async () => {
    setLoading(true);
    try {
      // Fetch category
      const { data: catData, error: catError } = await supabase
        .from('categories')
        .select('*')
        .eq('id', id)
        .single();

      if (catError) throw catError;
      setCategory(catData);

      // Fetch products
      const { data: prodData, error: prodError } = await supabase
        .from('products')
        .select('*')
        .eq('category_id', id)
        .order('created_at', { ascending: false });

      if (prodError) throw prodError;
      setProducts(prodData || []);
    } catch (err) {
      console.error('Error fetching category data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Sort and filter products
  const displayProducts = products
    .filter(p => filterStock === 'all' || p.stock_status === filterStock)
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return new Date(b.created_at) - new Date(a.created_at);
    });

  if (loading) {
    return (
      <div className="page-content">
        <LoadingSpinner fullPage />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="page-content">
        <div className="empty-state" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span className="empty-state-icon">🔍</span>
          <h3>Category Not Found</h3>
          <p>This category doesn't exist or has been removed.</p>
          <Link to="/" className="btn btn-secondary" style={{ marginTop: '16px' }}>Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        .category-page {
          padding-top: var(--header-height);
          min-height: 100vh;
          background: var(--color-bg);
        }
        .category-hero {
          background: var(--color-bg-alt);
          padding: 64px 0;
          color: var(--color-text);
          text-align: center;
        }
        .category-hero-inner {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .category-hero-breadcrumb {
          font-size: 0.85rem;
          color: var(--color-text-muted);
          margin-bottom: 12px;
          display: inline-block;
        }
        .category-hero-breadcrumb a {
          color: var(--color-text-secondary);
          text-decoration: none;
          transition: color 0.2s;
        }
        .category-hero-breadcrumb a:hover {
          color: var(--color-primary);
        }
        .category-hero-title {
          font-family: var(--font-heading);
          font-size: 2.5rem;
          font-weight: 800;
          margin-bottom: 8px;
          letter-spacing: -0.02em;
          color: var(--color-text);
        }
        .category-hero-count {
          color: var(--color-text-secondary);
          font-size: 1rem;
        }
        .category-controls {
          padding: 32px 0;
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          align-items: center;
          justify-content: flex-end;
        }
        .category-controls select {
          padding: 10px 16px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--color-border);
          font-size: 0.9rem;
          background: var(--color-bg);
          color: var(--color-text);
          cursor: pointer;
          width: auto;
          outline: none;
          transition: border-color var(--transition-base), box-shadow var(--transition-base);
        }
        .category-controls select:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 2px var(--color-primary-light);
        }
        .products-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
          padding-bottom: 80px;
        }
        .empty-state {
          padding: 80px 20px;
          text-align: center;
          background: var(--color-bg);
          border-radius: var(--radius-md);
        }
        .empty-state-icon {
          font-size: 3rem;
          margin-bottom: 16px;
          display: block;
        }
        .empty-state h3 {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--color-text);
          margin-bottom: 8px;
        }
        .empty-state p {
          color: var(--color-text-secondary);
          margin-bottom: 24px;
        }
        @media (max-width: 1024px) {
          .products-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 768px) {
          .products-grid { grid-template-columns: repeat(2, 1fr); gap: 16px; }
          .category-hero { padding: 40px 0; }
          .category-hero-title { font-size: 2rem; }
          .category-controls { justify-content: flex-start; }
        }
      `}</style>

      <div className="category-page">
        <div className="category-hero">
          <div className="container">
            <div className="category-hero-breadcrumb">
              <Link to="/">Home</Link> / {category.name}
            </div>
            <h1 className="category-hero-title">{category.name}</h1>
            <p className="category-hero-count">
              {products.length} product{products.length !== 1 ? 's' : ''} available
            </p>
          </div>
        </div>

        <div className="container">
          {products.length > 0 && (
            <div className="category-controls">
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="created_at">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
              <select value={filterStock} onChange={(e) => setFilterStock(e.target.value)}>
                <option value="all">All Items</option>
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>
          )}

          {displayProducts.length > 0 ? (
            <div className="products-grid">
              {displayProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">🔍</span>
              <h3>No Matching Products</h3>
              <p>Try adjusting your filters to see more products.</p>
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-state-icon">🏗️</span>
              <h3>Products Coming Soon!</h3>
              <p>We're adding products to this category. Check back later!</p>
              <Link to="/" className="btn btn-secondary" style={{ marginTop: '16px' }}>
                Browse Other Categories
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
