import { useState, useEffect, useRef } from 'react';
import { sliderAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { compressImage } from '../../utils/imageUtils';
import './Admin.css';

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  link_url: '/products',
  is_active: 1,
  sort_order: 0,
  image_url: '',
};

export default function AdminSlider() {
  const [slides, setSlides]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId]   = useState(null);
  const [form, setForm]       = useState(EMPTY_FORM);
  const [saving, setSaving]   = useState(false);
  const [preview, setPreview] = useState('');
  const fileRef = useRef();

  const load = async () => {
    setLoading(true);
    try {
      const res = await sliderAPI.getAll();
      setSlides(res.data.slides);
    } catch {
      toast.error('Failed to load slides');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setPreview('');
    setShowForm(true);
  };

  const openEdit = (s) => {
    setEditId(s.id);
    setForm({
      title: s.title || '',
      subtitle: s.subtitle || '',
      link_url: s.link_url || '/products',
      is_active: s.is_active,
      sort_order: s.sort_order || 0,
      image_url: '',
    });
    setPreview(s.image_url);
    setShowForm(true);
  };

  const handleImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, 1400, 0.82);
      setForm(f => ({ ...f, image_url: compressed }));
      setPreview(compressed);
    } catch {
      toast.error('Image compression failed');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.image_url && !editId) {
      toast.error('Please upload an image');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form };
      // If editing and no new image, don't send image_url
      if (editId && !form.image_url) delete payload.image_url;

      if (editId) {
        await sliderAPI.update(editId, payload);
        toast.success('Slide updated!');
      } else {
        await sliderAPI.create(payload);
        toast.success('Slide added!');
      }
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this slide?')) return;
    try {
      await sliderAPI.delete(id);
      toast.success('Slide deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  const toggleActive = async (s) => {
    try {
      await sliderAPI.update(s.id, { ...s, image_url: undefined, is_active: s.is_active ? 0 : 1 });
      toast.success(s.is_active ? 'Slide hidden' : 'Slide shown');
      load();
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">🖼️ Image Slider</h1>
          <p className="admin-page-subtitle">Manage homepage image slideshow</p>
        </div>
        <button className="btn-admin-add" onClick={openAdd}>+ Add Slide</button>
      </div>

      <div style={{ background: '#F8F4FF', border: '1px solid #E0D4FF', borderRadius: 12, padding: '12px 18px', marginBottom: 24, fontSize: 13, color: '#50C878' }}>
        💡 Slides appear as a full-width slideshow below the hero section. Upload high-quality banner images (recommended: 1400×500px).
      </div>

      {loading ? (
        <div className="admin-loading">Loading slides...</div>
      ) : (
        <div className="slider-admin-grid">
          {slides.length === 0 ? (
            <div className="admin-empty">No slides yet. Click "+ Add Slide" to upload your first banner image.</div>
          ) : (
            slides.map((s, idx) => (
              <div key={s.id} className="slide-admin-card" style={{ opacity: s.is_active ? 1 : 0.55 }}>
                <div className="slide-admin-img-wrap">
                  <img src={s.image_url} alt={s.title || `Slide ${idx+1}`} className="slide-admin-img" />
                  <div className="slide-admin-overlay">
                    {s.title && <div className="slide-overlay-title">{s.title}</div>}
                    {s.subtitle && <div className="slide-overlay-sub">{s.subtitle}</div>}
                  </div>
                  <div className="slide-admin-badge">#{s.sort_order || idx+1}</div>
                  {!s.is_active && <div className="slide-hidden-badge">Hidden</div>}
                </div>
                <div className="slide-admin-meta">
                  <span style={{ fontSize: 12, color: '#888' }}>→ {s.link_url}</span>
                </div>
                <div className="banner-admin-actions">
                  <button className="btn-table-edit" onClick={() => openEdit(s)}>✏️ Edit</button>
                  <button
                    className={s.is_active ? 'btn-table-warn' : 'btn-table-success'}
                    onClick={() => toggleActive(s)}
                  >
                    {s.is_active ? '🙈 Hide' : '👁️ Show'}
                  </button>
                  <button className="btn-table-del" onClick={() => handleDelete(s.id)}>🗑️ Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="admin-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 560 }}>
            <div className="admin-modal-header">
              <h2>{editId ? 'Edit Slide' : 'Add New Slide'}</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSave} className="admin-form">

              {/* Image Upload */}
              <div className="form-group">
                <label className="form-label">Banner Image *</label>
                <div
                  className="image-upload-box"
                  style={{ height: preview ? 'auto' : 160, padding: preview ? 0 : '30px 20px', overflow: 'hidden', borderRadius: 12, cursor: 'pointer' }}
                  onClick={() => fileRef.current.click()}
                >
                  {preview ? (
                    <div style={{ position: 'relative' }}>
                      <img src={preview} alt="Preview" style={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 12, display: 'block' }} />
                      <div style={{ position: 'absolute', bottom: 8, right: 8, background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 12, padding: '4px 10px', borderRadius: 8, cursor: 'pointer' }}>
                        🔄 Change Image
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 36, marginBottom: 8 }}>🖼️</div>
                      <div className="upload-text">Click to upload banner image</div>
                      <div style={{ fontSize: 12, color: '#aaa', marginTop: 4 }}>JPG, PNG, WEBP — Max 5MB</div>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImage} />
              </div>

              <div className="form-group">
                <label className="form-label">Title (shown over image)</label>
                <input className="form-input" placeholder="e.g. Spring Sale" value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>

              <div className="form-group">
                <label className="form-label">Subtitle</label>
                <input className="form-input" placeholder="e.g. Up to 50% Off" value={form.subtitle}
                  onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))} />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Link URL (when clicked)</label>
                  <input className="form-input" placeholder="/products" value={form.link_url}
                    onChange={e => setForm(f => ({ ...f, link_url: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Sort Order</label>
                  <input className="form-input" type="number" min="0" value={form.sort_order}
                    onChange={e => setForm(f => ({ ...f, sort_order: +e.target.value }))} />
                </div>
              </div>

              <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <input type="checkbox" id="slide_active" checked={!!form.is_active}
                  onChange={e => setForm(f => ({ ...f, is_active: e.target.checked ? 1 : 0 }))}
                  style={{ width: 18, height: 18, accentColor: '#50C878' }} />
                <label htmlFor="slide_active" style={{ fontWeight: 600, fontSize: 14 }}>Show on homepage</label>
              </div>

              <div className="admin-form-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-save" disabled={saving}>
                  {saving ? 'Saving...' : editId ? 'Update Slide' : 'Add Slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
