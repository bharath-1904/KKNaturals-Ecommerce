import { useState, useEffect } from 'react';
import { heroAPI } from '../../services/api';
import { toast } from 'react-toastify';
import './Admin.css';

const FIELD_MAP = [
  { section: '🏷️ Tag & Heading', fields: [
    { key: 'hero_tag',    label: 'Tag Text',       placeholder: 'Summer Sale 2026' },
    { key: 'hero_h1',     label: 'Main Heading',   placeholder: 'Shop Smarter,' },
    { key: 'hero_h1_sub', label: 'Colored Sub-Heading', placeholder: 'Live Better' },
    { key: 'hero_desc',   label: 'Description',    placeholder: 'Discover thousands of products...', multiline: true },
  ]},
  { section: '🔘 Buttons', fields: [
    { key: 'hero_btn1',      label: 'Button 1 Text',   placeholder: 'Shop Now' },
    { key: 'hero_btn1_link', label: 'Button 1 Link',   placeholder: '/products' },
    { key: 'hero_btn2',      label: 'Button 2 Text',   placeholder: 'New Arrivals' },
    { key: 'hero_btn2_link', label: 'Button 2 Link',   placeholder: '/products?sort=newest' },
  ]},
  { section: '📊 Stats', fields: [
    { key: 'hero_stat1_num',   label: 'Stat 1 Number', placeholder: '50K+' },
    { key: 'hero_stat1_label', label: 'Stat 1 Label',  placeholder: 'Products' },
    { key: 'hero_stat2_num',   label: 'Stat 2 Number', placeholder: '10K+' },
    { key: 'hero_stat2_label', label: 'Stat 2 Label',  placeholder: 'Brands' },
    { key: 'hero_stat3_num',   label: 'Stat 3 Number', placeholder: 'Free' },
    { key: 'hero_stat3_label', label: 'Stat 3 Label',  placeholder: 'Delivery' },
  ]},
];

// Compress image to base64
function compressImage(file, maxWidth = 1200) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function AdminHero() {
  const [form, setForm]     = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);

  const handleImageUpload = async (e, field = 'hero_image') => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image too large. Max size is 10MB.');
      return;
    }
    toast.info('Compressing image...');
    const maxWidth = field === 'hero_bg_image' ? 1600 : field === 'hero_mobile_bg_image' ? 800 : 1200;
    const compressed = await compressImage(file, maxWidth);
    setForm(prev => ({ ...prev, [field]: compressed }));
    toast.success('Image uploaded!');
  };

  useEffect(() => {
    heroAPI.get().then(res => {
      setForm(res.data.settings || {});
    }).catch(() => toast.error('Failed to load hero settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await heroAPI.update(form);
      toast.success('Hero banner updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="admin-loading">Loading hero settings...</div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">🦸 Hero Banner</h1>
          <p className="admin-page-subtitle">Edit the main banner on the homepage</p>
        </div>
        <button className="btn-save" onClick={handleSave} disabled={saving} style={{ padding: '10px 28px' }}>
          {saving ? 'Saving...' : '💾 Save Changes'}
        </button>
      </div>

      {/* ── Desktop & Mobile Banner Images (side by side) ── */}
      <div className="hero-section-card" style={{ marginBottom: 18 }}>
        <div className="hero-section-title">🖼️ Banner Background Images</div>
        <p style={{ fontSize: 13, color: '#888', margin: '0 0 18px' }}>
          Upload separate images for <strong style={{ color: '#1a6e38' }}>Desktop</strong> and <strong style={{ color: '#0369a1' }}>Mobile</strong>.
          The correct image will automatically show based on screen size.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

          {/* ── DESKTOP ── */}
          <div style={{ border: '2px solid #d1fae5', borderRadius: 16, overflow: 'hidden', background: '#f0fdf4' }}>
            {/* Header */}
            <div style={{ background: 'linear-gradient(135deg,#1a6e38,#3aa860)', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>🖥️</span>
              <div>
                <div style={{ color: '#fff', fontWeight: 800, fontSize: 13 }}>Desktop Banner</div>
                <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11 }}>Shown on screens ≥ 768px</div>
              </div>
            </div>

            {/* Size info */}
            <div style={{ padding: '10px 14px 0' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[['📐','1400 × 500 px'],['🗂️','PNG / JPG / WEBP'],['💾','Max 10 MB']].map(([icon, val]) => (
                  <span key={val} style={{ background: '#dcfce7', color: '#166534', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, border: '1px solid #bbf7d0' }}>
                    {icon} {val}
                  </span>
                ))}
              </div>
            </div>

            {/* Upload area */}
            <div style={{ padding: 14 }}>
              {form.hero_bg_image ? (
                <div style={{ position: 'relative' }}>
                  <img src={form.hero_bg_image} alt="Desktop BG"
                    style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 12, border: '2px solid #86efac', display: 'block' }} />
                  <div style={{ position: 'absolute', top: 8, left: 8, background: '#16a34a', color: '#fff', fontSize: 10, fontWeight: 800, padding: '2px 10px', borderRadius: 20 }}>
                    ✓ DESKTOP
                  </div>
                  <button type="button" onClick={() => setForm(prev => ({ ...prev, hero_bg_image: '' }))}
                    style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                    ✕ Remove
                  </button>
                  <div style={{ marginTop: 6, textAlign: 'center' }}>
                    <label style={{ cursor: 'pointer', fontSize: 12, color: '#16a34a', fontWeight: 600, textDecoration: 'underline' }}>
                      🔄 Change image
                      <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'hero_bg_image')} style={{ display: 'none' }} />
                    </label>
                  </div>
                </div>
              ) : (
                <label style={{ cursor: 'pointer', display: 'block' }}>
                  <div style={{ border: '2px dashed #86efac', borderRadius: 12, padding: '28px 16px', textAlign: 'center', background: '#fff', transition: 'border-color 0.2s' }}>
                    <div style={{ fontSize: 36 }}>🌄</div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: '#15803d', marginTop: 8 }}>Click to upload desktop image</div>
                    <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>Recommended: 1400 × 500 px</div>
                    <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>PNG, JPG, WEBP · Max 10MB</div>
                  </div>
                  <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'hero_bg_image')} style={{ display: 'none' }} />
                </label>
              )}
            </div>
          </div>

          {/* ── MOBILE ── */}
          <div style={{ border: '2px solid #bae6fd', borderRadius: 16, overflow: 'hidden', background: '#f0f9ff' }}>
            {/* Header */}
            <div style={{ background: 'linear-gradient(135deg,#0369a1,#0284c7)', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>📱</span>
              <div>
                <div style={{ color: '#fff', fontWeight: 800, fontSize: 13 }}>Mobile Banner</div>
                <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11 }}>Shown on screens &lt; 768px</div>
              </div>
            </div>

            {/* Size info */}
            <div style={{ padding: '10px 14px 0' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[['📐','768 × 500 px'],['🗂️','PNG / JPG / WEBP'],['💾','Max 10 MB']].map(([icon, val]) => (
                  <span key={val} style={{ background: '#e0f2fe', color: '#0369a1', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, border: '1px solid #7dd3fc' }}>
                    {icon} {val}
                  </span>
                ))}
              </div>
              {!form.hero_mobile_bg_image && (
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 6, fontStyle: 'italic' }}>
                  💡 If not set, desktop image will be used on mobile too
                </div>
              )}
            </div>

            {/* Upload area */}
            <div style={{ padding: 14 }}>
              {form.hero_mobile_bg_image ? (
                <div style={{ position: 'relative' }}>
                  <img src={form.hero_mobile_bg_image} alt="Mobile BG"
                    style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 12, border: '2px solid #7dd3fc', display: 'block' }} />
                  <div style={{ position: 'absolute', top: 8, left: 8, background: '#0284c7', color: '#fff', fontSize: 10, fontWeight: 800, padding: '2px 10px', borderRadius: 20 }}>
                    ✓ MOBILE
                  </div>
                  <button type="button" onClick={() => setForm(prev => ({ ...prev, hero_mobile_bg_image: '' }))}
                    style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none', borderRadius: 8, padding: '4px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                    ✕ Remove
                  </button>
                  <div style={{ marginTop: 6, textAlign: 'center' }}>
                    <label style={{ cursor: 'pointer', fontSize: 12, color: '#0284c7', fontWeight: 600, textDecoration: 'underline' }}>
                      🔄 Change image
                      <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'hero_mobile_bg_image')} style={{ display: 'none' }} />
                    </label>
                  </div>
                </div>
              ) : (
                <label style={{ cursor: 'pointer', display: 'block' }}>
                  <div style={{ border: '2px dashed #7dd3fc', borderRadius: 12, padding: '28px 16px', textAlign: 'center', background: '#fff' }}>
                    <div style={{ fontSize: 36 }}>📱</div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: '#0369a1', marginTop: 8 }}>Click to upload mobile image</div>
                    <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>Recommended: 768 × 500 px</div>
                    <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>PNG, JPG, WEBP · Max 10MB</div>
                  </div>
                  <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'hero_mobile_bg_image')} style={{ display: 'none' }} />
                </label>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* ── Gradient Colors (fallback when no bg image) ── */}
      <div className="hero-section-card" style={{ marginBottom: 18 }}>
        <div className="hero-section-title">🎨 Banner Gradient Colors <span style={{ fontSize: 12, fontWeight: 400, color: '#aaa' }}>(used when no background image)</span></div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
          {[['hero_color1', 'Start Color', '#50C878'], ['hero_color2', 'End Color', '#3aa860']].map(([key, label, fallback]) => (
            <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label className="form-label">{label}</label>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input type="color" value={form[key] || fallback}
                  onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                  style={{ width: 48, height: 40, border: '1.5px solid #e5e7eb', borderRadius: 8, cursor: 'pointer', padding: 2 }} />
                <input className="form-input" value={form[key] || fallback}
                  onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                  style={{ width: 110, fontFamily: 'monospace' }} placeholder={fallback} />
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label className="form-label">Preview</label>
            <div style={{ width: 160, height: 40, borderRadius: 10, background: `linear-gradient(135deg, ${form.hero_color1 || '#50C878'}, ${form.hero_color2 || '#3aa860'})`, border: '1.5px solid #e5e7eb' }} />
          </div>
        </div>
      </div>

      {/* ── Text Colors ── */}
      <div className="hero-section-card" style={{ marginBottom: 18 }}>
        <div className="hero-section-title">🖊️ Text Colors</div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {[
            ['hero_text_color',  'Heading Color',     '#ffffff'],
            ['hero_sub_color',   'Sub-Heading Color', '#FFD700'],
            ['hero_desc_color',  'Description Color', 'rgba(255,255,255,0.85)'],
          ].map(([key, label, fallback]) => (
            <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label className="form-label">{label}</label>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input type="color"
                  value={form[key]?.startsWith('rgba') ? '#ffffff' : (form[key] || fallback)}
                  onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                  style={{ width: 48, height: 40, border: '1.5px solid #e5e7eb', borderRadius: 8, cursor: 'pointer', padding: 2 }} />
                <input className="form-input" value={form[key] || fallback}
                  onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                  style={{ width: 130, fontFamily: 'monospace', fontSize: 12 }} placeholder={fallback} />
              </div>
              <div style={{ width: 40, height: 18, borderRadius: 4, background: form[key] || fallback, border: '1px solid #ddd' }} />
            </div>
          ))}
        </div>
      </div>

      {/* ── Right-side Visual Image ── */}
      <div className="hero-section-card" style={{ marginBottom: 18 }}>
        <div className="hero-section-title">🛍️ Right-Side Visual Image</div>
        <p style={{ fontSize: 13, color: '#888', margin: '0 0 14px' }}>
          Image shown on the right side of the banner. <strong style={{ color: '#555' }}>Recommended: 600×400px. Max 10MB.</strong>
        </p>
        {form.hero_image ? (
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <img src={form.hero_image} alt="Hero Visual" style={{ width: 280, height: 180, objectFit: 'cover', borderRadius: 14, border: '1.5px solid #e5e7eb', display: 'block' }} />
            <button type="button" onClick={() => setForm(prev => ({ ...prev, hero_image: '' }))}
              style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.65)', color: '#fff', border: 'none', borderRadius: 8, padding: '4px 12px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
              ✕ Remove
            </button>
          </div>
        ) : (
          <label style={{ display: 'inline-block', cursor: 'pointer' }}>
            <div style={{ border: '2px dashed #d1d5db', borderRadius: 14, padding: '28px 40px', textAlign: 'center', background: '#fafafa' }}>
              <div style={{ fontSize: 36 }}>🖼️</div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#444', marginTop: 8 }}>Click to upload visual image</div>
              <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>PNG, JPG, WEBP — Max 10MB</div>
            </div>
            <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'hero_image')} style={{ display: 'none' }} />
          </label>
        )}
      </div>

      {/* Live Preview */}
      <div className="hero-admin-preview" style={{
        backgroundImage: form.hero_bg_image
          ? `url(${form.hero_bg_image})`
          : `linear-gradient(135deg, ${form.hero_color1 || '#50C878'} 0%, ${form.hero_color2 || '#3aa860'} 100%)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}>
        <div className="hero-preview-inner">
          <div className="hero-preview-tag">{form.hero_tag || 'Tag'}</div>
          <div className="hero-preview-h1" style={{ color: form.hero_text_color || '#fff' }}>
            {form.hero_h1 || 'Main Heading'}<br />
            <span className="hero-preview-sub" style={{ color: form.hero_sub_color || '#FFD700' }}>{form.hero_h1_sub || 'Sub Heading'}</span>
          </div>
          <div className="hero-preview-desc" style={{ color: form.hero_desc_color || 'rgba(255,255,255,0.85)' }}>{form.hero_desc || 'Description text...'}</div>
          <div className="hero-preview-btns">
            <span className="hero-preview-btn1">{form.hero_btn1 || 'Button 1'} →</span>
            <span className="hero-preview-btn2">{form.hero_btn2 || 'Button 2'}</span>
          </div>
          <div className="hero-preview-stats">
            {[1,2,3].map(n => (
              <div key={n} className="hero-preview-stat">
                <strong>{form[`hero_stat${n}_num`] || '—'}</strong>
                <span>{form[`hero_stat${n}_label`] || '—'}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="hero-preview-emoji">
          {form.hero_image
            ? <img src={form.hero_image} alt="Hero" style={{ width: 90, height: 70, objectFit: 'cover', borderRadius: 10 }} />
            : '🛍️'
          }
        </div>
      </div>

      <form onSubmit={handleSave}>
        {FIELD_MAP.map(section => (
          <div key={section.section} className="hero-section-card">
            <div className="hero-section-title">{section.section}</div>
            <div className="modal-grid" style={{ gridTemplateColumns: section.fields.length <= 2 ? '1fr' : 'repeat(2,1fr)', gap: 14 }}>
              {section.fields.map(f => (
                <div key={f.key} className="form-group">
                  <label className="form-label">{f.label}</label>
                  {f.multiline ? (
                    <textarea
                      className="form-input"
                      rows={3}
                      placeholder={f.placeholder}
                      value={form[f.key] || ''}
                      onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                      style={{ resize: 'vertical' }}
                    />
                  ) : (
                    <input
                      className="form-input"
                      placeholder={f.placeholder}
                      value={form[f.key] || ''}
                      onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </form>
    </div>
  );
}
