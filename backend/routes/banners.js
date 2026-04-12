const router = require('express').Router();
const db = require('../config/db');
const { verifyToken, adminOnly } = require('../middleware/auth');

// GET all banners (public - for home page)
router.get('/', async (req, res) => {
  try {
    const [banners] = await db.query(
      'SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC'
    );
    res.json({ success: true, banners });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET all banners for admin (includes inactive)
router.get('/admin/all', verifyToken, adminOnly, async (req, res) => {
  try {
    const [banners] = await db.query('SELECT * FROM banners ORDER BY sort_order ASC');
    res.json({ success: true, banners });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create banner (admin)
router.post('/', verifyToken, adminOnly, async (req, res) => {
  try {
    const { tag, title, subtitle, emoji, color, link_url, is_active, sort_order, image_url, text_color } = req.body;
    const [result] = await db.query(
      'INSERT INTO banners (tag, title, subtitle, emoji, color, link_url, is_active, sort_order, image_url, text_color) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [tag, title, subtitle || '', emoji || '🛍️', color || 'pink', link_url || '/products', is_active ?? 1, sort_order || 0, image_url || null, text_color || '#ffffff']
    );
    res.status(201).json({ success: true, message: 'Banner created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update banner (admin)
router.put('/:id', verifyToken, adminOnly, async (req, res) => {
  try {
    const { tag, title, subtitle, emoji, color, link_url, is_active, sort_order, image_url, text_color } = req.body;
    // Try with image_url + text_color; if column missing, add it and retry
    try {
      await db.query(
        'UPDATE banners SET tag=?, title=?, subtitle=?, emoji=?, color=?, link_url=?, is_active=?, sort_order=?, image_url=?, text_color=? WHERE id=?',
        [tag, title, subtitle || '', emoji || '🛍️', color || 'pink', link_url || '/products', is_active ?? 1, sort_order || 0, image_url || null, text_color || '#ffffff', req.params.id]
      );
    } catch (colErr) {
      if (colErr.code === 'ER_BAD_FIELD_ERROR') {
        await db.query('ALTER TABLE banners ADD COLUMN IF NOT EXISTS image_url LONGTEXT DEFAULT NULL').catch(() => {});
        await db.query("ALTER TABLE banners ADD COLUMN IF NOT EXISTS text_color VARCHAR(20) DEFAULT '#ffffff'").catch(() => {});
        await db.query(
          'UPDATE banners SET tag=?, title=?, subtitle=?, emoji=?, color=?, link_url=?, is_active=?, sort_order=?, image_url=?, text_color=? WHERE id=?',
          [tag, title, subtitle || '', emoji || '🛍️', color || 'pink', link_url || '/products', is_active ?? 1, sort_order || 0, image_url || null, text_color || '#ffffff', req.params.id]
        );
      } else throw colErr;
    }
    res.json({ success: true, message: 'Banner updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE banner (admin)
router.delete('/:id', verifyToken, adminOnly, async (req, res) => {
  try {
    await db.query('DELETE FROM banners WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Banner deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
