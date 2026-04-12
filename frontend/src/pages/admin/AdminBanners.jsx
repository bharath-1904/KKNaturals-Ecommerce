import { useState, useEffect } from 'react';
import { bannerAPI } from '../../services/api';
import { toast } from 'react-toastify';
import './Admin.css';

const COLOR_OPTIONS = [
  { value: 'pink',   label: '🌸 Pink',   bg: '#FFF0F3' },
  { value: 'green',  label: '🌿 Green',  bg: '#F0FFF4' },
  { value: 'purple', label: '💜 Purple', bg: '#F3F0FF' },
  { value: 'blue',   label: '💙 Blue',   bg: '#F0F8FF' },
  { value: 'orange', label: '🍊 Orange', bg: '#FFF8F0' },
  { value: 'yellow', label: '🌟 Yellow', bg: '#FFFEF0' },
];

const EMOJI_OPTIONS = ['🛍️','👗','👠','👒','🧴','🌿','🥦','🍎','🥕','📱','💻','⌚','📷','🎮','🏠','🛋️','🧹','🌺','💐','🎁','🎉','🔥','⚡','💎','🏷️','🚀','🌟','✨','💯','🎯'];

const EMPTY_FORM = {
  tag: '',
  title: '',
  subtitle: '',
  emoji: '🛍️',
  color: 'pink',
  link_url: '/products',
  is_active: 1,
  sort_order: 0,
};

export default function AdminBanners() {
  const [banners, setBanners]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [saving, setSaving]     = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await bannerAPI.getAll();
      setBanners(res.data.banners);
    } catch {
      toast.error('Failed to load banners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (b) => {
    setEditId(b.id);
    setForm({
      tag: b.tag,
      title: b.title,
      subtitle: b.subtitle || '',
      emoji: b.emoji || '🛍️',
      color: b.color || 'pink',
      link_url: b.link_url || '/products',
      is_active: b.is_active,
      sort_order: b.sort_order || 0,
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.tag.trim() || !form.title.trim()) {
      toast.error('Tag and Title are required');
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        await bannerAPI.update(editId, form);
        toast.success('Banner updated!');
      } else {
        await bannerAPI.create(form);
        toast.success('Banner created!');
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
    if (!window.confirm('Delete this banner?')) return;
    try {
      await bannerAPI.delete(id);
      toast.success('Banner deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  const toggleActive = async (b) => {
    try {
      await bannerAPI.update(b.id, { ...b, is_active: b.is_active ? 0 : 1 });
      toast.success(b.is_active ? 'Banner hidden' : 'Banner shown');
      load();
    } catch {
      toast.error('Failed to toggle');
    }
  };

  const colorStyle = (color) => {
    const c = COLOR_OPTIONS.find(o => o.value === color);
    return c ? c.bg : '#fff';
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">🖼️ Banners</h1>
          <p className="admin-page-subtitle">Manage homepage promotional banners</p>
        </div>
        <button className="btn-admin-add" onClick={openAdd}>+ Add Banner</button>
      </div>

      {/* Preview hint */}
      <div style={{ background: '#F8F4FF', border: '1px solid #E0D4FF', borderRadius: 12, padding: '12px 18px', marginBottom: 24, fontSize: 13, color: '#50C878' }}>
        💡 These banners appear on the homepage below the hero section. Max 3 banners recommended.
      </div>

      {loading ? (
        <div className="admin-loading">Loading banners...</div>
      ) : (
        <div className="banners-admin-grid">
          {banners.length === 0 ? (
            <div className="admin-empty">No banners yet. Click "+ Add Banner" to create one.</div>
          ) : (
            banners.map(b => (
              <div key={b.id} className="banner-admin-card" style={{ background: colorStyle(b.color), opacity: b.is_active ? 1 : 0.5 }}>
                <div className="banner-admin-preview">
                  <div className="banner-admin-left">
                    <span className="banner-admin-tag">{b.tag}</span>
                    <span className="banner-admin-title">{b.title}</span>
                    <span className="banner-admin-sub">{b.subtitle}</span>
                  </div>
                  <span className="banner-admin-emoji">{b.emoji}</span>
                </div>
                <div className="banner-admin-meta">
                  <span className="banner-admin-color-chip" style={{ background: colorStyle(b.color) }}>{b.color}</span>
                  <span style={{ fontSize: 12, color: '#888' }}>Order: {b.sort_order}</span>
                  <span style={{ fontSize: 12, color: '#888' }}>→ {b.link_url}</span>
                </div>
                <div className="banner-admin-actions">
                  <button className="btn-table-edit" onClick={() => openEdit(b)}>✏️ Edit</button>
                  <button
                    className={b.is_active ? 'btn-table-warn' : 'btn-table-success'}
                    onClick={() => toggleActive(b)}
                  >
                    {b.is_active ? '🙈 Hide' : '👁️ Show'}
                  </button>
                  <button className="btn-table-del" onClick={() => handleDelete(b.id)}>🗑️ Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="admin-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 540 }}>
            <div className="admin-modal-header">
              <h2>{editId ? 'Edit Banner' : 'Add New Banner'}</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSave} className="admin-form">

              {/* Live Preview */}
              <div className="banner-form-preview" style={{ background: colorStyle(form.color) }}>
                <div>
                  <div className="banner-tag" style={{ color: '#50C878', fontWeight: 800, fontSize: 11, letterSpacing: 1 }}>{form.tag || 'TAG'}</div>
                  <div style={{ fontWeight: 800, fontSize: 18, color: '#1a1a2e', marginTop: 4 }}>{form.title || 'Title'}</div>
                  <div style={{ fontSize: 13, color: '#666', marginTop: 2 }}>{form.subtitle || 'Subtitle'}</div>
                </div>
                <span style={{ fontSize: 48 }}>{form.emoji}</span>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Tag Label *</label>
                  <input className="form-input" placeholder="e.g. NEW ARRIVALS" value={form.tag}
                    onChange={e => setForm(f => ({ ...f, tag: e.target.value.toUpperCase() }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Sort Order</label>
                  <input className="form-input" type="number" min="0" value={form.sort_order}
                    onChange={e => setForm(f => ({ ...f, sort_order: +e.target.value }))} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-input" placeholder="e.g. Fashion Collection" value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>

              <div className="form-group">
                <label className="form-label">Subtitle</label>
                <input className="form-input" placeholder="e.g. 500+ Styles" value={form.subtitle}
                  onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))} />
              </div>

              <div className="form-group">
                <label className="form-label">Link URL (click destination)</label>
                <input className="form-input" placeholder="/products" value={form.link_url}
                  onChange={e => setForm(f => ({ ...f, link_url: e.target.value }))} />
              </div>

              {/* Color picker */}
              <div className="form-group">
                <label className="form-label">Card Color</label>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                  {COLOR_OPTIONS.map(c => (
                    <button type="button" key={c.value}
                      onClick={() => setForm(f => ({ ...f, color: c.value }))}
                      style={{
                        background: c.bg,
                        border: form.color === c.value ? '2px solid #50C878' : '2px solid #e0e0e0',
                        borderRadius: 8, padding: '6px 12px', cursor: 'pointer',
                        fontSize: 13, fontWeight: form.color === c.value ? 700 : 400,
                        color: '#50C878',
                      }}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Emoji picker */}
              <div className="form-group">
                <label className="form-label">Emoji Icon</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                  {EMOJI_OPTIONS.map(em => (
                    <button type="button" key={em}
                      onClick={() => setForm(f => ({ ...f, emoji: em }))}
                      className={`emoji-btn ${form.emoji === em ? 'selected' : ''}`}
                      style={{ fontSize: 22, padding: '4px 8px' }}
                    >
                      {em}
                    </button>
                  ))}
                </div>
                <div style={{ marginTop: 8 }}>
                  <label className="form-label" style={{ fontSize: 12 }}>Or type custom emoji:</label>
                  <input className="form-input" style={{ maxWidth: 80, textAlign: 'center', fontSize: 22 }}
                    value={form.emoji} onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))} />
                </div>
              </div>

              <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <input type="checkbox" id="is_active" checked={!!form.is_active}
                  onChange={e => setForm(f => ({ ...f, is_active: e.target.checked ? 1 : 0 }))}
                  style={{ width: 18, height: 18, accentColor: '#50C878' }} />
                <label htmlFor="is_active" style={{ fontWeight: 600, fontSize: 14 }}>Show on homepage</label>
              </div>

              <div className="admin-form-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-save" disabled={saving}>
                  {saving ? 'Saving...' : editId ? 'Update Banner' : 'Create Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
