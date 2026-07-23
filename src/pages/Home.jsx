import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import HeroBanner from '../components/HeroBanner';
import CategoryCard from '../components/CategoryCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      setCategories(data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        .home-page {
          padding-top: var(--header-height);
          min-height: 100vh;
        }
        .categories-section {
          padding: 64px 0 80px;
          background: var(--color-bg-alt);
        }
        .section-header {
          margin-bottom: 40px;
        }
        .section-title {
          font-size: 1.6rem;
          font-weight: 700;
          color: var(--color-text);
          letter-spacing: -0.02em;
          margin-bottom: 6px;
        }
        .section-subtitle {
          color: var(--color-text-muted);
          font-size: 0.92rem;
        }
        .categories-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        .categories-loading {
          display: flex;
          justify-content: center;
          padding: 60px 0;
        }
        @media (max-width: 900px) {
          .categories-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 600px) {
          .categories-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
          .categories-section { padding: 40px 0 56px; }
          .section-title { font-size: 1.3rem; }
        }
      `}</style>

      <div className="home-page">
        <HeroBanner />

        <section id="categories" className="categories-section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">Shop by Category</h2>
              <p className="section-subtitle">Browse our collection</p>
            </div>

            {loading ? (
              <div className="categories-loading">
                <LoadingSpinner />
              </div>
            ) : categories.length > 0 ? (
              <div className="categories-grid">
                {categories.map(category => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-state-icon">📦</span>
                <h3>No categories yet</h3>
                <p>Check back soon for new products!</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
