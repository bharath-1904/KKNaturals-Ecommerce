const router = require('express').Router();
const db = require('../config/db');
const { verifyToken, adminOnly } = require('../middleware/auth');

// GET active slides (public - for homepage)
router.get('/', async (req, res) => {
  try {
    const [slides] = await db.query(
      'SELECT id, image_url, title, subtitle, link_url, sort_order FROM slider_images WHERE is_active = 1 ORDER BY sort_order ASC'
    );
    res.json({ success: true, slides });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET all slides for admin
router.get('/admin/all', verifyToken, adminOnly, async (req, res) => {
  try {
    const [slides] = await db.query('SELECT * FROM slider_images ORDER BY sort_order ASC');
    res.json({ success: true, slides });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST add slide (admin)
router.post('/', verifyToken, adminOnly, async (req, res) => {
  try {
    const { image_url, title, subtitle, link_url, is_active, sort_order } = req.body;
    if (!image_url) return res.status(400).json({ success: false, message: 'Image is required' });
    const [result] = await db.query(
      'INSERT INTO slider_images (image_url, title, subtitle, link_url, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
      [image_url, title || '', subtitle || '', link_url || '/products', is_active ?? 1, sort_order || 0]
    );
    res.status(201).json({ success: true, message: 'Slide added', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update slide (admin)
router.put('/:id', verifyToken, adminOnly, async (req, res) => {
  try {
    const { image_url, title, subtitle, link_url, is_active, sort_order } = req.body;
    const fields = [];
    const values = [];
    if (image_url !== undefined) { fields.push('image_url=?'); values.push(image_url); }
    fields.push('title=?', 'subtitle=?', 'link_url=?', 'is_active=?', 'sort_order=?');
    values.push(title || '', subtitle || '', link_url || '/products', is_active ?? 1, sort_order || 0);
    values.push(req.params.id);
    await db.query(`UPDATE slider_images SET ${fields.join(',')} WHERE id=?`, values);
    res.json({ success: true, message: 'Slide updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE slide (admin)
router.delete('/:id', verifyToken, adminOnly, async (req, res) => {
  try {
    await db.query('DELETE FROM slider_images WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Slide deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
