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
          min-height: 100vh;
          position: relative;
        }
        .categories-section {
          padding: 40px 0 80px;
          position: relative;
        }
        .section-header-capsule {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 36px;
          background: rgba(255, 255, 255, 0.5);
          backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.8);
          padding: 20px 28px;
          border-radius: var(--radius-lg);
          box-shadow: 0 10px 30px rgba(0,0,0,0.03), inset 0 1px 1.5px rgba(255,255,255,1);
        }
        .section-title {
          font-size: 1.8rem;
          font-weight: 800;
          color: var(--color-text);
          letter-spacing: -0.03em;
        }
        .section-subtitle {
          color: var(--color-text-secondary);
          font-size: 0.9rem;
          font-weight: 500;
        }
        .categories-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }

        @media (max-width: 960px) {
          .categories-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 640px) {
          .categories-grid { grid-template-columns: repeat(2, 1fr); gap: 14px; }
          .section-header-capsule { flex-direction: column; align-items: flex-start; gap: 8px; padding: 16px 20px; }
          .section-title { font-size: 1.4rem; }
        }
      `}</style>

      <div className="home-page">
        <HeroBanner />

        <section id="categories" className="categories-section">
          <div className="container">
            <div className="section-header-capsule">
              <div>
                <h2 className="section-title">Shop by Category</h2>
                <p className="section-subtitle">Select a category to view all available products</p>
              </div>
              <span className="badge badge-accent" style={{ padding: '6px 16px', fontSize: '0.82rem' }}>
                ⭐ All In-Store Items
              </span>
            </div>

            {loading ? (
              <LoadingSpinner />
            ) : categories.length > 0 ? (
              <div className="categories-grid">
                {categories.map(category => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            ) : (
              <div className="glass-panel empty-state">
                <span className="empty-state-icon">📦</span>
                <h3>No Categories Found</h3>
                <p>Categories will appear here once configured in the admin console.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
