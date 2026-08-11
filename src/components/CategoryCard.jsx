import { Link } from 'react-router';

export default function CategoryCard({ category }) {
  return (
    <>
      <style>{`
        .category-glass-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 28px 16px;
          border-radius: var(--radius-lg);
          text-decoration: none;
          color: var(--color-text);
          background: rgba(255, 255, 255, 0.62);
          backdrop-filter: var(--glass-blur);
          -webkit-backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.9);
          box-shadow: 0 15px 35px -10px rgba(18, 50, 30, 0.06), inset 0 1px 1.5px rgba(255, 255, 255, 1);
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
          overflow: hidden;
        }
        .category-glass-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.9) 50%, transparent 100%);
        }
        .category-glass-card:hover {
          transform: translateY(-6px) scale(1.02);
          background: rgba(255, 255, 255, 0.88);
          border-color: rgba(16, 117, 56, 0.3);
          box-shadow: 0 25px 50px -10px rgba(16, 117, 56, 0.18), inset 0 1.5px 2px rgba(255, 255, 255, 1);
        }
        .category-lens-orb {
          width: 72px;
          height: 72px;
          border-radius: var(--radius-full);
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(240, 246, 242, 0.6) 100%);
          border: 1.5px solid rgba(255, 255, 255, 0.95);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          margin-bottom: 16px;
          box-shadow: 0 10px 25px rgba(16, 117, 56, 0.1), inset 0 2px 2px rgba(255, 255, 255, 1);
          transition: all 0.3s ease;
        }
        .category-glass-card:hover .category-lens-orb {
          transform: scale(1.1);
          box-shadow: 0 12px 30px rgba(16, 117, 56, 0.22), inset 0 2px 2px rgba(255, 255, 255, 1);
          border-color: rgba(16, 117, 56, 0.4);
        }
        .category-lens-orb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .category-emoji {
          font-size: 2.2rem;
        }
        .category-name {
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 0.95rem;
          color: var(--color-text);
          letter-spacing: -0.02em;
          margin-bottom: 4px;
        }
        .category-count-pill {
          font-size: 0.72rem;
          color: var(--color-primary);
          font-weight: 700;
          background: rgba(16, 117, 56, 0.08);
          padding: 2px 10px;
          border-radius: var(--radius-full);
        }
      `}</style>

      <Link to={`/category/${category.id}`} className="category-glass-card">
        <div className="category-lens-orb">
          {category.image_url ? (
            <img src={category.image_url} alt={category.name} />
          ) : (
            <span className="category-emoji">
              {getCategoryEmoji(category.name)}
            </span>
          )}
        </div>
        <span className="category-name">{category.name}</span>
        <span className="category-count-pill">Explore →</span>
      </Link>
    </>
  );
}

function getCategoryEmoji(name) {
  const map = {
    'Dry Fruits': '🥜',
    'Stationeries': '✏️',
    'Fancy Items': '✨',
    'Gifts & Toys': '🎁',
    'Cosmetics': '💄',
    'Hand Bag': '👜',
    'Plastic Items': '🧴',
    'House Keeping': '🏠',
  };
  return map[name] || '📦';
}
