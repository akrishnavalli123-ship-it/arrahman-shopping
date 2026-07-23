import { Link } from 'react-router';

export default function CategoryCard({ category }) {
  return (
    <>
      <style>{`
        .category-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 28px 16px;
          border-radius: var(--radius-md);
          text-decoration: none;
          color: var(--color-text);
          background: #FFFFFF;
          border: 1px solid var(--color-border);
          transition: all 0.2s ease;
        }
        .category-card:hover {
          transform: translateY(-2px);
          border-color: var(--color-primary);
          box-shadow: 0 4px 12px rgba(20, 107, 50, 0.06);
        }
        .category-card-image {
          width: 64px;
          height: 64px;
          border-radius: var(--radius-md);
          background: var(--color-bg-alt);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          margin-bottom: 14px;
        }
        .category-card-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .category-card-emoji {
          font-size: 1.8rem;
        }
        .category-card-name {
          font-weight: 600;
          font-size: 0.88rem;
          color: var(--color-text);
          letter-spacing: -0.01em;
        }
      `}</style>

      <Link to={`/category/${category.id}`} className="category-card">
        <div className="category-card-image">
          {category.image_url ? (
            <img src={category.image_url} alt={category.name} />
          ) : (
            <span className="category-card-emoji">
              {getCategoryEmoji(category.name)}
            </span>
          )}
        </div>
        <span className="category-card-name">{category.name}</span>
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
