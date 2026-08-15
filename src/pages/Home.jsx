import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, getDocs, query, orderBy, writeBatch, doc } from 'firebase/firestore';
import HeroBanner from '../components/HeroBanner';
import CategoryCard from '../components/CategoryCard';
import LoadingSpinner from '../components/LoadingSpinner';

const SEED_CATEGORIES = [
  { name: 'Dry Fruits', display_order: 1, image_url: null },
  { name: 'Stationeries', display_order: 2, image_url: null },
  { name: 'Fancy Items', display_order: 3, image_url: null },
  { name: 'Gifts & Toys', display_order: 4, image_url: null },
  { name: 'Cosmetics', display_order: 5, image_url: null },
  { name: 'Hand Bag', display_order: 6, image_url: null },
  { name: 'Plastic Items', display_order: 7, image_url: null },
  { name: 'House Keeping', display_order: 8, image_url: null }
];

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const catQuery = query(collection(db, 'categories'), orderBy('display_order', 'asc'));
      const qSnap = await getDocs(catQuery);
      
      let fetchedCategories = qSnap.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      // Auto-seed if Firestore categories collection is empty
      if (fetchedCategories.length === 0) {
        console.log('Seeding initial categories to Firestore...');
        const batch = writeBatch(db);
        
        SEED_CATEGORIES.forEach((cat) => {
          // Use name as ID or auto ID, let's use auto ID
          const newDocRef = doc(collection(db, 'categories'));
          batch.set(newDocRef, cat);
        });

        await batch.commit();
        
        // Re-fetch
        const newSnap = await getDocs(catQuery);
        fetchedCategories = newSnap.docs.map(docSnap => ({
          id: docSnap.id,
          ...docSnap.data()
        }));
      }

      setCategories(fetchedCategories);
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
