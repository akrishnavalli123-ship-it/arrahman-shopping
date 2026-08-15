import { useState, useEffect } from 'react';
import { db, storage } from '../../lib/firebase';
import {
  collection,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');

  const emptyForm = {
    name: '', description: '', price: '', category_id: '',
    image_url: '', stock_status: 'in_stock',
  };
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const [prodSnap, catSnap] = await Promise.all([
        getDocs(collection(db, 'products')),
        getDocs(query(collection(db, 'categories'), orderBy('display_order')))
      ]);

      const catList = catSnap.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      const catMap = new Map(catList.map(c => [c.id, c]));

      const prodList = prodSnap.docs.map(docSnap => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          categories: catMap.get(data.category_id) || null
        };
      });

      setProducts(prodList);
      setCategories(catList);
    } catch (err) {
      console.error('Error fetching data:', err);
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
      const fileExt = file.name.split('.').pop();
      const filePath = `product-images/${crypto.randomUUID()}.${fileExt}`;
      const storageRef = ref(storage, filePath);

      await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(storageRef);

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
        description: formData.description,
        price: parseFloat(formData.price),
        category_id: formData.category_id,
        image_url: formData.image_url || null,
        stock_status: formData.stock_status,
      };

      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), payload);
      } else {
        payload.created_at = new Date().toISOString();
        const newDocRef = doc(collection(db, 'products'));
        await setDoc(newDocRef, payload);
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);
      fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      category_id: product.category_id,
      image_url: product.image_url || '',
      stock_status: product.stock_status,
      created_at: product.created_at || null
    });
    setShowForm(true);
    setError('');
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;

    try {
      await deleteDoc(doc(db, 'products', product.id));
      fetchData();
    } catch (err) {
      setError('Failed to delete product: ' + err.message);
    }
  };

  const displayProducts = filterCategory === 'all'
    ? products
    : products.filter(p => p.category_id === filterCategory);

  return (
    <>
      <style>{`
        .admin-prod-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 28px;
          flex-wrap: wrap;
          gap: 16px;
        }
        .prod-admin-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 20px;
        }
        .prod-admin-card {
          background: rgba(255, 255, 255, 0.68);
          backdrop-filter: var(--glass-blur);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: 0 10px 25px rgba(18, 50, 30, 0.05), inset 0 1px 1.5px rgba(255, 255, 255, 1);
          transition: all 0.25s ease;
          display: flex;
          flex-direction: column;
        }
        .prod-admin-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(16, 117, 56, 0.15);
        }
        .prod-admin-img {
          height: 160px;
          background: rgba(240, 246, 242, 0.6);
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .prod-admin-img img { width: 100%; height: 100%; object-fit: cover; }
        .glass-dropzone {
          border: 2px dashed rgba(16, 117, 56, 0.3);
          background: rgba(255, 255, 255, 0.6);
          border-radius: var(--radius-md);
          padding: 20px;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .glass-dropzone:hover {
          background: rgba(255, 255, 255, 0.9);
          border-color: var(--color-primary);
        }
      `}</style>

      <div>
        <div className="admin-prod-header">
          <div>
            <h1 className="admin-page-title">📦 Product Inventory</h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
              Manage shop products, pricing, stock levels, and gallery images.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <select
              className="glass-select"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">All Categories ({products.length})</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                setShowForm(true);
                setEditingId(null);
                setFormData({ ...emptyForm, category_id: categories[0]?.id || '' });
                setError('');
              }}
            >
              + Add Product
            </button>
          </div>
        </div>

        {error && <div className="badge badge-danger" style={{ width: '100%', padding: '12px', marginBottom: '20px' }}>⚠️ {error}</div>}

        {showForm && (
          <div className="modal-overlay">
            <div className="modal" style={{ maxWidth: '580px' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '20px' }}>
                {editingId ? '✏️ Edit Product' : '➕ Add New Product'}
              </h2>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>Product Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Premium California Almonds 500g"
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>Price (₹) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="450.00"
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>Category *</label>
                    <select
                      value={formData.category_id}
                      onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                      required
                    >
                      <option value="">Select Category</option>
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>Stock Status</label>
                    <select
                      value={formData.stock_status}
                      onChange={(e) => setFormData({ ...formData, stock_status: e.target.value })}
                    >
                      <option value="in_stock">In Stock</option>
                      <option value="low_stock">Low Stock</option>
                      <option value="out_of_stock">Out of Stock</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>Upload Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      style={{ padding: '8px', fontSize: '0.82rem' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>Image URL</label>
                  <input
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>Product Description</label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Provide details about size, brand, quality, or weight..."
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                  <button type="submit" className="btn btn-primary" disabled={saving || uploading} style={{ flex: 1 }}>
                    {saving ? 'Saving...' : editingId ? 'Update Product' : 'Add to Catalog'}
                  </button>
                  <button type="button" className="btn btn-outline" onClick={() => { setShowForm(false); setEditingId(null); }}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : displayProducts.length > 0 ? (
          <div className="prod-admin-grid">
            {displayProducts.map(p => (
              <div key={p.id} className="prod-admin-card">
                <div className="prod-admin-img">
                  {p.image_url ? <img src={p.image_url} alt="" /> : <span style={{ fontSize: '3rem', opacity: 0.3 }}>📦</span>}
                </div>
                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: '0.98rem', marginBottom: '4px' }}>{p.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
                    📁 {p.categories?.name || 'Uncategorized'}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <span className="price" style={{ fontSize: '1.15rem' }}>₹{Number(p.price).toFixed(2)}</span>
                    <span className={`badge ${p.stock_status === 'in_stock' ? 'badge-success' : p.stock_status === 'low_stock' ? 'badge-warning' : 'badge-danger'}`}>
                      {p.stock_status.replace('_', ' ')}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                    <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => handleEdit(p)}>
                      ✏️ Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p)}>
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-panel empty-state">
            <span className="empty-state-icon">📦</span>
            <h3>No products found</h3>
            <p>Add your first product to this category.</p>
          </div>
        )}
      </div>
    </>
  );
}
