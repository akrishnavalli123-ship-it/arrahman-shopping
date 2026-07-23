import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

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
      const [prodRes, catRes] = await Promise.all([
        supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('display_order'),
      ]);

      setProducts(prodRes.data || []);
      setCategories(catRes.data || []);
    } catch (err) {
      console.error('Error:', err);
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
      const filePath = `${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath);

      setFormData(prev => ({ ...prev, image_url: urlData.publicUrl }));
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
        const { error } = await supabase.from('products').update(payload).eq('id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').insert(payload);
        if (error) throw error;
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
    });
    setShowForm(true);
    setError('');
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;

    const { error } = await supabase.from('products').delete().eq('id', product.id);
    if (error) {
      setError(error.message);
    } else {
      fetchData();
    }
  };

  const displayProducts = filterCategory === 'all'
    ? products
    : products.filter(p => p.category_id === filterCategory);

  const stockColors = {
    in_stock: 'badge-success',
    low_stock: 'badge-warning',
    out_of_stock: 'badge-danger',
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
        .manage-controls {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
        }
        .product-form-card {
          background: white;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 28px;
          margin-bottom: 24px;
          animation: fadeInUp 0.3s ease;
        }
        .product-form-card h3 {
          font-family: var(--font-heading);
          font-size: 1.2rem;
          margin-bottom: 20px;
        }
        .product-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .product-form-full { grid-column: 1 / -1; }
        .image-upload-area {
          border: 1px dashed var(--color-border);
          border-radius: var(--radius-md);
          padding: 24px;
          text-align: center;
          cursor: pointer;
          transition: border-color 0.2s;
          position: relative;
          background: var(--color-bg-alt);
        }
        .image-upload-area:hover { border-color: var(--color-primary); }
        .image-upload-area input {
          position: absolute;
          inset: 0;
          opacity: 0;
          cursor: pointer;
        }
        .image-preview {
          margin-top: 12px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .image-preview img {
          width: 64px; height: 64px;
          border-radius: var(--radius-sm);
          object-fit: cover;
          border: 1px solid var(--color-border);
        }
        .products-grid-admin {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 20px;
        }
        .product-admin-card {
          background: white;
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          overflow: hidden;
          transition: box-shadow 0.2s, transform 0.2s;
        }
        .product-admin-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-sm); }
        .product-admin-image {
          height: 160px;
          background: var(--color-bg-alt);
          overflow: hidden;
          border-bottom: 1px solid var(--color-border);
        }
        .product-admin-image img {
          width: 100%; height: 100%;
          object-fit: cover;
        }
        .product-admin-image-placeholder {
          width: 100%; height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3rem;
        }
        .product-admin-body { padding: 16px; }
        .product-admin-name {
          font-family: var(--font-heading);
          font-weight: 600;
          font-size: 0.95rem;
          margin-bottom: 4px;
          color: var(--color-text);
        }
        .product-admin-category {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          margin-bottom: 8px;
        }
        .product-admin-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        .product-admin-price {
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 1.1rem;
          color: var(--color-text);
        }
        .product-admin-actions {
          display: flex;
          gap: 8px;
        }
        .form-actions {
          display: flex;
          gap: 12px;
          margin-top: 20px;
        }
        @media (max-width: 600px) {
          .product-form-grid { grid-template-columns: 1fr; }
          .products-grid-admin { grid-template-columns: 1fr; }
        }
      `}</style>

      <div>
        <div className="manage-header">
          <h1 className="manage-title">📦 Manage Products</h1>
          <div className="manage-controls">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              style={{ padding: '8px 14px', borderRadius: '6px', border: '1.5px solid var(--color-border)', width: 'auto', fontSize: '0.85rem' }}
            >
              <option value="all">All Categories</option>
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

        {error && (
          <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.08)', borderRadius: '8px', color: 'var(--color-danger)', marginBottom: '16px', fontSize: '0.9rem' }}>
            ⚠️ {error}
          </div>
        )}

        {/* Add/Edit Form */}
        {showForm && (
          <div className="product-form-card">
            <h3>{editingId ? '✏️ Edit Product' : '➕ Add New Product'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="product-form-grid">
                <div className="form-group">
                  <label className="form-label">Product Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Product name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="0.00"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Stock Status</label>
                  <select
                    value={formData.stock_status}
                    onChange={(e) => setFormData({ ...formData, stock_status: e.target.value })}
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="low_stock">Low Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
                <div className="form-group product-form-full">
                  <label className="form-label">Description</label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Product description..."
                  />
                </div>
                <div className="form-group product-form-full">
                  <label className="form-label">Product Image</label>
                  <div className="image-upload-area">
                    <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                    <p style={{ color: 'var(--color-text-light)', fontSize: '0.9rem' }}>
                      {uploading ? '⏳ Uploading...' : '📁 Click or drag to upload image'}
                    </p>
                  </div>
                  {formData.image_url && (
                    <div className="image-preview">
                      <img src={formData.image_url} alt="Preview" />
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-text-light)', flex: 1, wordBreak: 'break-all' }}>
                        {formData.image_url}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, image_url: '' })}
                        style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }}
                      >
                        ✕
                      </button>
                    </div>
                  )}
                  <div style={{ marginTop: '8px' }}>
                    <label className="form-label" style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Or paste image URL:</label>
                    <input
                      type="url"
                      value={formData.image_url}
                      onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                </div>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-sm" disabled={saving || uploading}>
                  {saving ? 'Saving...' : (editingId ? 'Update Product' : 'Add Product')}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setShowForm(false); setEditingId(null); setError(''); }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-light)' }}>Loading products...</div>
        ) : displayProducts.length > 0 ? (
          <div className="products-grid-admin">
            {displayProducts.map(product => (
              <div key={product.id} className="product-admin-card">
                <div className="product-admin-image">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} />
                  ) : (
                    <div className="product-admin-image-placeholder">📦</div>
                  )}
                </div>
                <div className="product-admin-body">
                  <div className="product-admin-name">{product.name}</div>
                  <div className="product-admin-category">
                    📁 {product.categories?.name || 'Uncategorized'}
                  </div>
                  <div className="product-admin-row">
                    <span className="product-admin-price">₹{Number(product.price).toFixed(2)}</span>
                    <span className={`badge ${stockColors[product.stock_status]}`} style={{ fontSize: '0.7rem' }}>
                      {product.stock_status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="product-admin-actions">
                    <button className="btn btn-outline btn-sm" style={{ flex: 1, fontSize: '0.8rem', padding: '6px' }} onClick={() => handleEdit(product)}>
                      ✏️ Edit
                    </button>
                    <button className="btn btn-danger btn-sm" style={{ fontSize: '0.8rem', padding: '6px 12px' }} onClick={() => handleDelete(product)}>
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--color-text-light)', background: 'white', borderRadius: '16px' }}>
            <span style={{ fontSize: '3rem', display: 'block', marginBottom: '12px' }}>📦</span>
            <p>No products yet. Click "Add Product" to get started.</p>
          </div>
        )}
      </div>
    </>
  );
}
