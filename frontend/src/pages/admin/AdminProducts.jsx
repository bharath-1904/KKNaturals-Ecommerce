import { useState, useEffect, useRef } from 'react';
import { productAPI, categoryAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { compressImage } from '../../utils/imageUtils';

const emptyForm = {
  name: '', description: '', price: '', original_price: '',
  category_id: '', stock: '', badge: '', image_url: '',
  specifications: []
};

export default function AdminProducts() {
  const [products,     setProducts]     = useState([]);
  const [categories,   setCategories]   = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [modal,        setModal]        = useState(false);
  const [editing,      setEditing]      = useState(null);
  const [form,         setForm]         = useState(emptyForm);
  const [search,       setSearch]       = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [saving,       setSaving]       = useState(false);
  const fileInputRef = useRef(null);

  const fetchProducts = () => {
    productAPI.getAll({ limit: 100 })
      .then(res => setProducts(res.data.products))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
    categoryAPI.getAll().then(res => setCategories(res.data.categories));
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setImagePreview(null);
    setModal(true);
  };

  const openEdit = (p) => {
    setEditing(p.id);
    setForm({
      name:           p.name,
      description:    p.description || '',
      price:          p.price,
      original_price: p.original_price || '',
      category_id:    p.category_id || '',
      stock:          p.stock,
      badge:          p.badge || '',
      image_url:      p.image_url || '',
      specifications: (() => {
        try { return p.specifications ? JSON.parse(p.specifications) : []; }
        catch { return []; }
      })(),
    });
    setImagePreview(p.image_url || null);
    setModal(true);
  };

  /* Image file → compressed base64 */
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('Image must be under 10MB'); return; }
    try {
      const compressed = await compressImage(file, 800, 0.78);
      setImagePreview(compressed);
      setForm(prev => ({ ...prev, image_url: compressed }));
    } catch {
      toast.error('Failed to process image. Try another file.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await productAPI.update(editing, form);
        toast.success('Product updated! ✅');
      } else {
        await productAPI.create(form);
        toast.success('Product created! 🎉');
      }
      setModal(false);
      fetchProducts();
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Failed to save product';
      toast.error('Error: ' + msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productAPI.delete(id);
      toast.success('Deleted!');
      fetchProducts();
    } catch { toast.error('Delete failed'); }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h2 className="admin-page-title">Products 🛍️</h2>

      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-search">
          <span>🔍</span>
          <input
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 13, color: '#8E9AAB' }}>{filtered.length} products</span>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Add Product</button>
        </div>
      </div>

      {/* Table */}
      {loading ? <div className="spinner" /> : (
        <div className="card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 50, height: 50, borderRadius: 12,
                          background: '#F5F7FA', overflow: 'hidden',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0, border: '1.5px solid #F0F0F5'
                        }}>
                          {p.image_url
                            ? <img src={p.image_url} alt={p.name}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : <span style={{ fontSize: 22, color: '#8E9AAB' }}>🖼️</span>
                          }
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13 }}>{p.name}</div>
                          {p.badge && (
                            <span style={{
                              background: '#EEF2FF', color: '#50C878',
                              fontSize: 9, fontWeight: 700, padding: '2px 7px', borderRadius: 20
                            }}>{p.badge}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 12, color: '#8E9AAB' }}>
                      {p.category_icon} {p.category_name || '—'}
                    </td>
                    <td>
                      <strong style={{ color: '#50C878' }}>₹{Number(p.price).toLocaleString()}</strong>
                      {p.original_price && (
                        <div style={{ fontSize: 10, color: '#8E9AAB', textDecoration: 'line-through' }}>
                          ₹{Number(p.original_price).toLocaleString()}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${
                        p.stock > 10 ? 'badge-success' :
                        p.stock > 0  ? 'badge-warning' : 'badge-danger'
                      }`}>
                        {p.stock > 0 ? p.stock : 'Out'}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: '#FBBF24', fontSize: 12 }}>
                        {'★'.repeat(Math.floor(p.rating || 0))}
                      </span>
                      <span style={{ fontSize: 11, color: '#8E9AAB', marginLeft: 3 }}>
                        {Number(p.rating || 0).toFixed(1)}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm"  onClick={() => handleDelete(p.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div style={{ textAlign: 'center', padding: 40, color: '#8E9AAB' }}>
                No products found
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Add / Edit Modal ─────────────────── */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? '✏️ Edit Product' : '➕ Add New Product'}</h3>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>

            <form onSubmit={handleSave}>

              {/* ── Image Upload ── */}
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label className="form-label">Product Image</label>

                {/* Upload box */}
                <div
                  className="image-upload-box"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />
                  {imagePreview ? (
                    <div style={{ position: 'relative' }}>
                      <img src={imagePreview} alt="preview" className="upload-preview" />
                      <div style={{
                        position: 'absolute', bottom: 8, right: 8,
                        background: 'rgba(0,0,0,0.5)', color: '#fff',
                        fontSize: 11, padding: '4px 10px', borderRadius: 20, fontWeight: 600
                      }}>
                        Click to change
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="upload-icon">🖼️</div>
                      <div className="upload-text">Click to upload image</div>
                      <div className="upload-hint">PNG, JPG, WEBP — max 5MB</div>
                    </>
                  )}
                </div>

                {/* URL input */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '10px 0 6px' }}>
                  <div style={{ flex: 1, height: 1, background: '#E8EAF0' }} />
                  <span style={{ fontSize: 11, color: '#8E9AAB', flexShrink: 0 }}>OR paste image URL</span>
                  <div style={{ flex: 1, height: 1, background: '#E8EAF0' }} />
                </div>
                <input
                  className="form-input"
                  placeholder="https://example.com/product.jpg"
                  value={form.image_url?.startsWith('data:') ? '' : form.image_url}
                  onChange={e => {
                    const val = e.target.value;
                    setForm({ ...form, image_url: val });
                    setImagePreview(val || null);
                  }}
                />
              </div>

              {/* ── Fields Grid ── */}
              <div className="modal-grid">

                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label className="form-label">Product Name *</label>
                  <input
                    className="form-input"
                    placeholder="e.g. Wireless Earbuds Pro"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Selling Price (₹) *</label>
                  <input
                    className="form-input"
                    type="number" min="0"
                    placeholder="1299"
                    value={form.price}
                    onChange={e => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Original Price (₹)</label>
                  <input
                    className="form-input"
                    type="number" min="0"
                    placeholder="1999"
                    value={form.original_price}
                    onChange={e => setForm({ ...form, original_price: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-input form-select"
                    value={form.category_id}
                    onChange={e => setForm({ ...form, category_id: e.target.value })}
                  >
                    <option value="">Select category</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Stock Quantity</label>
                  <input
                    className="form-input"
                    type="number" min="0"
                    placeholder="50"
                    value={form.stock}
                    onChange={e => setForm({ ...form, stock: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label className="form-label">Badge</label>
                  <div className="badge-picker">
                    {['', 'HOT', 'NEW', 'SALE', 'TOP', 'BESTSELLER', '50% OFF', 'ORGANIC', 'LIMITED'].map(b => (
                      <button
                        key={b}
                        type="button"
                        className={`badge-option ${form.badge === b ? 'selected' : ''}`}
                        onClick={() => setForm({ ...form, badge: b })}
                      >
                        {b || 'None'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    placeholder="Enter product description..."
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    style={{ resize: 'vertical' }}
                  />
                </div>

                {/* ── Specifications ── */}
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>Specifications</label>
                    <button
                      type="button"
                      onClick={() => setForm(f => ({ ...f, specifications: [...f.specifications, { key: '', value: '' }] }))}
                      style={{ background: '#EEF2FF', color: '#50C878', border: 'none', borderRadius: 8, padding: '5px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                    >
                      + Add Row
                    </button>
                  </div>
                  {form.specifications.length === 0 && (
                    <div style={{ color: '#aaa', fontSize: 13, textAlign: 'center', padding: '14px 0', border: '1.5px dashed #E0E0E0', borderRadius: 10 }}>
                      No specifications yet. Click "+ Add Row"
                    </div>
                  )}
                  {form.specifications.map((spec, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <input
                        className="form-input"
                        placeholder="Property (e.g. Material)"
                        value={spec.key}
                        onChange={e => {
                          const specs = [...form.specifications];
                          specs[idx] = { ...specs[idx], key: e.target.value };
                          setForm(f => ({ ...f, specifications: specs }));
                        }}
                        style={{ flex: 1 }}
                      />
                      <input
                        className="form-input"
                        placeholder="Value (e.g. Cotton)"
                        value={spec.value}
                        onChange={e => {
                          const specs = [...form.specifications];
                          specs[idx] = { ...specs[idx], value: e.target.value };
                          setForm(f => ({ ...f, specifications: specs }));
                        }}
                        style={{ flex: 1 }}
                      />
                      <button
                        type="button"
                        onClick={() => setForm(f => ({ ...f, specifications: f.specifications.filter((_, i) => i !== idx) }))}
                        style={{ background: '#FEE2E2', color: '#EF4444', border: 'none', borderRadius: 8, padding: '0 12px', fontSize: 16, cursor: 'pointer', flexShrink: 0 }}
                      >✕</button>
                    </div>
                  ))}
                </div>

              </div>

              {/* ── Submit ── */}
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={saving}
                  style={{ flex: 1 }}
                >
                  {saving ? 'Saving...' : editing ? '✅ Update Product' : '🎉 Create Product'}
                </button>
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() => setModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
