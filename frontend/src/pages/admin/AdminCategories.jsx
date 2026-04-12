import { useState, useEffect, useRef } from 'react';
import { categoryAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { compressImage } from '../../utils/imageUtils';

const emptyForm = { name: '', image_url: '', icon: '' };

const CAT_COLORS = [
  'linear-gradient(135deg,#50C878,#3aa860)',
  'linear-gradient(135deg,#FF6584,#FF9BAE)',
  'linear-gradient(135deg,#06B6D4,#67E8F9)',
  'linear-gradient(135deg,#22C55E,#4ADE80)',
  'linear-gradient(135deg,#F97316,#FBA94C)',
  'linear-gradient(135deg,#8B5CF6,#A78BFA)',
  'linear-gradient(135deg,#EC4899,#F9A8D4)',
  'linear-gradient(135deg,#14B8A6,#5EEAD4)',
];

// Emoji icon options grouped by category type
const ICON_OPTIONS = [
  '🛒','🛍️','🏪','🏬','🏷️',
  '📱','💻','🖥️','⌨️','🖱️','📷','🎮','📺','🔌','🔋',
  '👗','👔','👟','👠','👜','💍','🧣','🧥','👒','👓',
  '🍎','🥦','🥕','🍞','🧃','🥛','☕','🍕','🍔','🥗',
  '💄','💅','🧴','🪥','🧹','🛁','🪞','🧼','💊','🩺',
  '🏠','🛋️','🛏️','🪴','🕯️','🖼️','🔧','🧺','🪟','🚪',
  '📚','📖','✏️','📝','🎨','🖌️','🎭','🎬','🎵','🎸',
  '⚽','🏋️','🚴','🏊','🎯','🏸','🥊','🧘','🛹','⛺',
  '🐾','🐕','🐈','🐠','🌿','🪴','🌸','🌻','🍀','🌴',
  '🚗','🛻','🏍️','🚲','✈️','🛳️','🚂','🛺','⛽','🔑',
  '🎁','🎀','🎊','🎉','🪆','🧸','🪀','🎲','♟️','🎪',
  '💼','📊','🗂️','📋','🖨️','📠','📦','🔒','💰','🏦',
];

export default function AdminCategories() {
  const [categories,    setCategories]    = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [modal,         setModal]         = useState(false);
  const [editing,       setEditing]       = useState(null);
  const [form,          setForm]          = useState(emptyForm);
  const [imagePreview,  setImagePreview]  = useState(null);
  const [saving,        setSaving]        = useState(false);
  const [search,        setSearch]        = useState('');
  const [showIconPicker, setShowIconPicker] = useState(false);
  const fileInputRef = useRef(null);

  const fetchCategories = () => {
    categoryAPI.getAll()
      .then(res => setCategories(res.data.categories))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setImagePreview(null);
    setShowIconPicker(false);
    setModal(true);
  };

  const openEdit = (cat) => {
    setEditing(cat.id);
    setForm({ name: cat.name, image_url: cat.image_url || '', icon: cat.icon || '' });
    setImagePreview(cat.image_url || null);
    setShowIconPicker(false);
    setModal(true);
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('Image must be under 10MB'); return; }
    try {
      const compressed = await compressImage(file, 600, 0.78);
      setImagePreview(compressed);
      setForm(prev => ({ ...prev, image_url: compressed }));
    } catch {
      toast.error('Failed to process image. Try another file.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Category name required'); return; }
    setSaving(true);
    try {
      if (editing) {
        await categoryAPI.update(editing, form);
        toast.success('Category updated!');
      } else {
        await categoryAPI.create(form);
        toast.success('Category created!');
      }
      setModal(false);
      fetchCategories();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await categoryAPI.delete(id);
      toast.success('Category deleted');
      fetchCategories();
    } catch {
      toast.error('Delete failed');
    }
  };

  const filtered = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h2 className="admin-page-title">Categories</h2>

      {/* Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-search">
          <span>🔍</span>
          <input
            placeholder="Search categories..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 13, color: '#8E9AAB' }}>{filtered.length} categories</span>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Add Category</button>
        </div>
      </div>

      {/* Category Cards Grid */}
      {loading ? <div className="spinner" /> : (
        <div className="category-cards-grid">
          {filtered.map((cat, idx) => (
            <div key={cat.id} className="category-card">
              <div
                className="cat-card-img-wrap"
                style={{ background: CAT_COLORS[idx % CAT_COLORS.length] }}
              >
                {cat.image_url
                  ? <img src={cat.image_url} alt={cat.name} className="cat-card-img" />
                  : cat.icon
                    ? <span style={{ fontSize: 38 }}>{cat.icon}</span>
                    : <span className="cat-card-initial">{cat.name.charAt(0).toUpperCase()}</span>
                }
              </div>
              {cat.icon && (
                <div style={{
                  position: 'absolute', top: 8, right: 8,
                  background: 'rgba(255,255,255,0.92)',
                  borderRadius: 20, padding: '2px 8px', fontSize: 18,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.12)'
                }}>
                  {cat.icon}
                </div>
              )}
              <div className="cat-card-name">{cat.name}</div>
              <div className="cat-card-id">ID: {cat.id}</div>
              <div className="cat-card-actions">
                <button
                  className="btn btn-outline btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => openEdit(cat)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(cat.id, cat.name)}
                >
                  Del
                </button>
              </div>
            </div>
          ))}

          {/* Add new card */}
          <div className="category-card add-cat-card" onClick={openAdd}>
            <div className="add-cat-icon">+</div>
            <div className="cat-card-name" style={{ color: '#50C878' }}>Add Category</div>
          </div>
        </div>
      )}

      {filtered.length === 0 && !loading && (
        <div className="empty-state">
          <div className="emoji">🗂️</div>
          <h3>No categories found</h3>
          <p>Add your first category!</p>
        </div>
      )}

      {/* ─── Modal ─────────────────────────────── */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? 'Edit Category' : 'Add Category'}</h3>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>

            <form onSubmit={handleSave}>

              {/* ── Icon Picker ── */}
              <div className="form-group" style={{ marginBottom: 18 }}>
                <label className="form-label">Category Icon</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {/* Current icon preview */}
                  <div style={{
                    width: 52, height: 52, borderRadius: 14, flexShrink: 0,
                    background: form.icon ? 'linear-gradient(135deg,#F0F2FF,#FFF0F5)' : '#F5F7FA',
                    border: '2px dashed #D0D5E8',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: form.icon ? 28 : 20, cursor: 'pointer'
                  }} onClick={() => setShowIconPicker(!showIconPicker)}>
                    {form.icon || '➕'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setShowIconPicker(!showIconPicker)}
                      style={{ marginBottom: 6, width: '100%' }}
                    >
                      {showIconPicker ? 'Close Icon Picker ▲' : (form.icon ? `Change Icon (${form.icon})` : 'Pick an Icon ▼')}
                    </button>
                    {form.icon && (
                      <button
                        type="button"
                        style={{ background: 'none', border: 'none', color: '#EF4444', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}
                        onClick={() => setForm(prev => ({ ...prev, icon: '' }))}
                      >
                        ✕ Remove icon
                      </button>
                    )}
                  </div>
                </div>

                {/* Emoji Grid */}
                {showIconPicker && (
                  <div style={{
                    marginTop: 10,
                    background: '#F8F9FF',
                    border: '1.5px solid #E0E3F5',
                    borderRadius: 14,
                    padding: 12,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 6,
                    maxHeight: 200,
                    overflowY: 'auto',
                  }}>
                    {ICON_OPTIONS.map(emoji => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => {
                          setForm(prev => ({ ...prev, icon: emoji }));
                          setShowIconPicker(false);
                        }}
                        style={{
                          width: 40, height: 40, fontSize: 22,
                          background: form.icon === emoji ? 'linear-gradient(135deg,#50C87822,#FF658422)' : '#fff',
                          border: form.icon === emoji ? '2px solid #50C878' : '1.5px solid #E8EAF0',
                          borderRadius: 10, cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          transition: 'transform 0.1s',
                        }}
                        onMouseOver={e => e.currentTarget.style.transform = 'scale(1.18)'}
                        onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                        title={emoji}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Image Upload ── */}
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label className="form-label">Category Image <span style={{ color: '#8E9AAB', fontWeight: 400 }}>(optional)</span></label>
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
                      <div className="upload-hint">PNG, JPG, WEBP — max 10MB</div>
                    </>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '10px 0 6px' }}>
                  <div style={{ flex: 1, height: 1, background: '#E8EAF0' }} />
                  <span style={{ fontSize: 11, color: '#8E9AAB' }}>OR paste image URL</span>
                  <div style={{ flex: 1, height: 1, background: '#E8EAF0' }} />
                </div>
                <input
                  className="form-input"
                  placeholder="https://example.com/category.jpg"
                  value={form.image_url?.startsWith('data:') ? '' : form.image_url}
                  onChange={e => {
                    const val = e.target.value;
                    setForm({ ...form, image_url: val });
                    setImagePreview(val || null);
                  }}
                />
              </div>

              {/* ── Name ── */}
              <div className="form-group">
                <label className="form-label">Category Name *</label>
                <input
                  className="form-input"
                  placeholder="e.g. Electronics, Fashion, Grocery"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  required
                  autoFocus
                />
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={saving}
                  style={{ flex: 1 }}
                >
                  {saving ? 'Saving...' : editing ? 'Update Category' : 'Create Category'}
                </button>
                <button className="btn btn-outline" type="button" onClick={() => setModal(false)}>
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
