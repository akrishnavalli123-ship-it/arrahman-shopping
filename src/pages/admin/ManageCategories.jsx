import { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { uploadImage, deleteImageByUrl } from '../../lib/storage';
import {
  collection,
  getDocs,
  query,
  orderBy,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
  limit
} from 'firebase/firestore';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', image_url: '', display_order: 0 });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [deleteWarning, setDeleteWarning] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const catQuery = query(collection(db, 'categories'), orderBy('display_order', 'asc'));
      const qSnap = await getDocs(catQuery);
      const fetched = qSnap.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
      setCategories(fetched || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');

    try {
      const downloadUrl = await uploadImage(file, 'category-images');
      setFormData(prev => ({ ...prev, image_url: downloadUrl }));
    } catch (err) {
      setError('Image upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
        name: formData.name,
        image_url: formData.image_url || null,
        display_order: parseInt(formData.display_order) || 0,
      };

      if (editingId) {
        await updateDoc(doc(db, 'categories', editingId), payload);
      } else {
        const newDocRef = doc(collection(db, 'categories')); // Auto ID
        await setDoc(newDocRef, payload);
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
    setError('');
    try {
      // Query Firestore products to see if any references this category ID
      const prodQuery = query(
        collection(db, 'products'),
        where('category_id', '==', cat.id),
        limit(1)
      );
      const prodSnap = await getDocs(prodQuery);

      if (!prodSnap.empty) {
        setDeleteWarning({
          category: cat,
          productCount: prodSnap.size, // Will be at least 1
        });
        return;
      }

      if (window.confirm(`Delete "${cat.name}"? This cannot be undone.`)) {
        await deleteDoc(doc(db, 'categories', cat.id));
        await deleteImageByUrl(cat.image_url);
        fetchCategories();
      }
    } catch (err) {
      setError('Failed to delete category: ' + err.message);
    }
  };

  return (
    <>
      <style>{`
        .admin-page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 28px;
          flex-wrap: wrap;
          gap: 16px;
        }
        .admin-page-title {
          font-size: 1.8rem;
          font-weight: 800;
          color: var(--color-text);
          letter-spacing: -0.03em;
        }
        .categories-glass-table-wrap {
          background: rgba(255, 255, 255, 0.68);
          backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-xl);
          padding: 24px;
          box-shadow: 0 20px 50px rgba(0,0,0,0.04), inset 0 1.5px 2px rgba(255, 255, 255, 1);
          overflow-x: auto;
        }
        .cat-thumb-lens {
          width: 46px; height: 46px;
          border-radius: var(--radius-md);
          background: rgba(255, 255, 255, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          font-size: 1.5rem;
        }
        .cat-thumb-lens img { width: 100%; height: 100%; object-fit: cover; }
        .action-btn-glass {
          padding: 6px 14px;
          border-radius: var(--radius-full);
          background: rgba(255, 255, 255, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.9);
          font-weight: 700;
          font-size: 0.82rem;
          color: var(--color-text);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .action-btn-glass:hover {
          background: var(--color-primary);
          color: white;
          transform: translateY(-2px);
        }
      `}</style>

      <div>
        <div className="admin-page-header">
          <div>
            <h1 className="admin-page-title">📁 Store Categories</h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
              Add, organize, and manage shop product categories.
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setShowForm(true);
              setEditingId(null);
              setFormData({ name: '', image_url: '', display_order: categories.length + 1 });
              setError('');
            }}
          >
            + Add New Category
          </button>
        </div>

        {error && <div className="badge badge-danger" style={{ width: '100%', padding: '12px', marginBottom: '20px' }}>⚠️ {error}</div>}

        {deleteWarning && (
          <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px', background: 'rgba(217, 119, 6, 0.12)', borderColor: 'rgba(217, 119, 6, 0.3)' }}>
            <h4 style={{ color: '#B45309', marginBottom: '4px' }}>Cannot Delete "{deleteWarning.category.name}"</h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
              This category currently contains products. Reassign or delete those products before deleting this category.
            </p>
            <button className="btn btn-outline btn-sm" onClick={() => setDeleteWarning(null)} style={{ marginTop: '12px' }}>
              Dismiss
            </button>
          </div>
        )}

        {showForm && (
          <div className="modal-overlay">
            <div className="modal">
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '20px' }}>
                {editingId ? '✏️ Edit Category' : '➕ Create New Category'}
              </h2>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>Category Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Dry Fruits"
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>Display Order</label>
                  <input
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                    min="0"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>Upload Image (Firebase Storage)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    style={{ padding: '8px', fontSize: '0.82rem' }}
                  />
                  {uploading && (
                    <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-primary)', marginTop: '4px' }}>
                      Uploading image...
                    </span>
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>Image URL (Optional)</label>
                  <input
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                  <button type="submit" className="btn btn-primary" disabled={saving || uploading} style={{ flex: 1 }}>
                    {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
                  </button>
                  <button type="button" className="btn btn-outline" onClick={() => { setShowForm(false); setEditingId(null); }}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="categories-glass-table-wrap">
          {loading ? (
            <LoadingSpinner />
          ) : categories.length > 0 ? (
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Visual</th>
                  <th>Category Name</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td style={{ fontWeight: 800, color: 'var(--color-primary)' }}>#{cat.display_order}</td>
                    <td>
                      <div className="cat-thumb-lens">
                        {cat.image_url ? <img src={cat.image_url} alt="" /> : '📁'}
                      </div>
                    </td>
                    <td style={{ fontWeight: 800, fontSize: '1rem' }}>{cat.name}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button className="action-btn-glass" onClick={() => handleEdit(cat)}>✏️ Edit</button>
                        <button
                          className="action-btn-glass"
                          onClick={() => handleDelete(cat)}
                          style={{ color: 'var(--color-danger)' }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ textAlign: 'center', padding: '36px' }}>No categories created yet.</div>
          )}
        </div>
      </div>
    </>
  );
}
