const router = require('express').Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth');

// GET reviews for a product
router.get('/product/:productId', async (req, res) => {
  try {
    const [reviews] = await db.query(
      `SELECT r.*, u.name AS user_name FROM reviews r JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ? ORDER BY r.created_at DESC`,
      [req.params.productId]
    );
    res.json({ success: true, reviews });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST add review
router.post('/', verifyToken, async (req, res) => {
  try {
    const { product_id, rating, comment } = req.body;
    await db.query(
      'INSERT INTO reviews (user_id, product_id, rating, comment) VALUES (?, ?, ?, ?)',
      [req.user.id, product_id, rating, comment]
    );
    // Update product average rating
    await db.query(
      `UPDATE products p SET
        rating = (SELECT AVG(rating) FROM reviews WHERE product_id = ?),
        review_count = (SELECT COUNT(*) FROM reviews WHERE product_id = ?)
       WHERE p.id = ?`,
      [product_id, product_id, product_id]
    );
    res.status(201).json({ success: true, message: 'Review added' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
