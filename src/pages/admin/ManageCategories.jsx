import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', image_url: '', display_order: 0 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteWarning, setDeleteWarning] = useState(null);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      if (editingId) {
        const { error } = await supabase
          .from('categories')
          .update({
            name: formData.name,
            image_url: formData.image_url || null,
            display_order: formData.display_order,
          })
          .eq('id', editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('categories')
          .insert({
            name: formData.name,
            image_url: formData.image_url || null,
            display_order: formData.display_order || categories.length + 1,
          });

        if (error) throw error;
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({ name: '', image_url: '', display_order: 0 });
      fetchCategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setFormData({ name: cat.name, image_url: cat.image_url || '', display_order: cat.display_order });
    setShowForm(true);
    setError('');
  };

  const handleDelete = async (cat) => {
    // Check if any products reference this category
    const { count, error: countError } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('category_id', cat.id);

    if (countError) {
      setError('Failed to check products');
      return;
    }

    if (count > 0) {
      setDeleteWarning({
        category: cat,
        productCount: count,
      });
      return;
    }

    // No products — confirm and delete
    if (window.confirm(`Delete "${cat.name}"? This cannot be undone.`)) {
      const { error } = await supabase.from('categories').delete().eq('id', cat.id);
      if (error) {
        setError(error.message);
      } else {
        fetchCategories();
      }
    }
  };

  return (
    <>
      <style>{`
        .manage-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }
        .manage-title {
          font-family: var(--font-heading);
          font-size: 1.6rem;
          font-weight: 800;
          color: var(--color-text);
        }
        .manage-table-wrap {
          background: white;
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          overflow: hidden;
        }
        .manage-table {
          width: 100%;
          border-collapse: collapse;
        }
        .manage-table th {
          text-align: left;
          padding: 14px 16px;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--color-text-muted);
          background: white;
          border-bottom: 1px solid var(--color-border);
        }
        .manage-table td {
          padding: 14px 16px;
          border-bottom: 1px solid var(--color-border);
          vertical-align: middle;
        }
        .manage-table tr:last-child td { border-bottom: none; }
        .manage-table tr:hover td { background: var(--color-bg-alt); }
        .cat-image-thumb {
          width: 48px; height: 48px;
          border-radius: var(--radius-sm);
          overflow: hidden;
          background: var(--color-bg-alt);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--color-border);
        }
        .cat-image-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .actions-cell {
          display: flex;
          gap: 8px;
        }
        .action-btn {
          padding: 6px 12px;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-sm);
          background: white;
          font-size: 0.8rem;
          cursor: pointer;
          transition: all 0.2s;
          font-family: var(--font-body);
        }
        .action-btn:hover { background: var(--color-bg-alt); border-color: var(--color-text-secondary); }
        .action-btn-danger { color: #DC2626; border-color: #FECACA; }
        .action-btn-danger:hover { background: #FEF2F2; border-color: #F87171; }
        .form-card {
          background: white;
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          padding: 24px;
          margin-bottom: 24px;
          animation: fadeInUp 0.3s ease;
        }
        .form-card h3 {
          font-family: var(--font-heading);
          font-size: 1.2rem;
          margin-bottom: 20px;
        }
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .form-actions {
          display: flex;
          gap: 12px;
          margin-top: 20px;
        }
        .warning-banner {
          padding: 16px 20px;
          background: #FEF3C7;
          border: 1px solid #FDE68A;
          border-radius: var(--radius-md);
          margin-bottom: 16px;
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        .warning-banner-icon { font-size: 1.5rem; flex-shrink: 0; }
        .warning-banner-text h4 {
          color: #92400E;
          margin-bottom: 4px;
          font-size: 0.95rem;
        }
        .warning-banner-text p {
          color: #B45309;
          font-size: 0.85rem;
        }
        .warning-banner-close {
          margin-left: auto;
          background: none;
          border: none;
          color: #92400E;
          cursor: pointer;
          font-size: 1.2rem;
          padding: 0 4px;
        }
        @media (max-width: 600px) {
          .form-row { grid-template-columns: 1fr; }
          .manage-table { font-size: 0.85rem; }
          .actions-cell { flex-direction: column; }
        }
      `}</style>

      <div>
        <div className="manage-header">
          <h1 className="manage-title">📁 Manage Categories</h1>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              setShowForm(true);
              setEditingId(null);
              setFormData({ name: '', image_url: '', display_order: categories.length + 1 });
              setError('');
            }}
          >
            + Add Category
          </button>
        </div>

        {error && (
          <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.08)', borderRadius: '8px', color: 'var(--color-danger)', marginBottom: '16px', fontSize: '0.9rem' }}>
            ⚠️ {error}
          </div>
        )}

        {/* Delete Warning */}
        {deleteWarning && (
          <div className="warning-banner">
            <span className="warning-banner-icon">⚠️</span>
            <div className="warning-banner-text">
              <h4>Cannot Delete "{deleteWarning.category.name}"</h4>
              <p>
                This category has <strong>{deleteWarning.productCount}</strong> product{deleteWarning.productCount !== 1 ? 's' : ''} linked to it.
                Please reassign or delete those products first.
              </p>
            </div>
            <button className="warning-banner-close" onClick={() => setDeleteWarning(null)}>✕</button>
          </div>
        )}

        {/* Add/Edit Form */}
        {showForm && (
          <div className="form-card">
            <h3>{editingId ? '✏️ Edit Category' : '➕ Add New Category'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Dry Fruits"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Display Order</label>
                  <input
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                    min="0"
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                  {saving ? 'Saving...' : (editingId ? 'Update' : 'Add Category')}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setShowForm(false); setEditingId(null); setError(''); }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Categories Table */}
        <div className="manage-table-wrap">
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-light)' }}>Loading...</div>
          ) : categories.length > 0 ? (
            <table className="manage-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-text-light)', width: '60px' }}>
                      {cat.display_order}
                    </td>
                    <td>
                      <div className="cat-image-thumb">
                        {cat.image_url ? (
                          <img src={cat.image_url} alt={cat.name} />
                        ) : (
                          <span style={{ fontSize: '1.5rem' }}>📁</span>
                        )}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>{cat.name}</td>
                    <td>
                      <div className="actions-cell">
                        <button className="action-btn" onClick={() => handleEdit(cat)}>✏️ Edit</button>
                        <button className="action-btn action-btn-danger" onClick={() => handleDelete(cat)}>🗑️ Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-light)' }}>
              No categories yet. Click "Add Category" to create one.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
