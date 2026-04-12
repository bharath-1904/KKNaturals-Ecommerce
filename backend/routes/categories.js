const router = require('express').Router();
const db = require('../config/db');
const { verifyToken, adminOnly } = require('../middleware/auth');

// GET all categories
router.get('/', async (req, res) => {
  try {
    const [categories] = await db.query('SELECT * FROM categories ORDER BY name');
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create category (admin)
router.post('/', verifyToken, adminOnly, async (req, res) => {
  try {
    const { name, image_url, icon } = req.body;
    const [result] = await db.query(
      'INSERT INTO categories (name, image_url, icon) VALUES (?, ?, ?)',
      [name, image_url || null, icon || null]
    );
    res.status(201).json({ success: true, message: 'Category created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update (admin)
router.put('/:id', verifyToken, adminOnly, async (req, res) => {
  try {
    const { name, image_url, icon } = req.body;
    await db.query('UPDATE categories SET name=?, image_url=?, icon=? WHERE id=?', [name, image_url || null, icon || null, req.params.id]);
    res.json({ success: true, message: 'Category updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE (admin)
router.delete('/:id', verifyToken, adminOnly, async (req, res) => {
  try {
    await db.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
