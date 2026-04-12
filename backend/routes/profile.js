const router = require('express').Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const { verifyToken } = require('../middleware/auth');
const { sendPasswordChangedEmail } = require('../utils/emailService');

router.use(verifyToken);

// Update profile
router.put('/', async (req, res) => {
  try {
    const { name, phone } = req.body;
    await db.query('UPDATE users SET name=?, phone=? WHERE id=?', [name, phone, req.user.id]);
    res.json({ success: true, message: 'Profile updated' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Change password (with current password authentication check)
router.put('/password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res.status(400).json({ success: false, message: 'Current password and new password are required' });
    if (newPassword.length < 6)
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });

    const [rows] = await db.query('SELECT password, name, email FROM users WHERE id = ?', [req.user.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });

    const match = await bcrypt.compare(currentPassword, rows[0].password);
    if (!match) return res.status(400).json({ success: false, message: 'Current password is incorrect' });

    const hashed = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);

    // Send password changed alert email (non-blocking)
    sendPasswordChangedEmail({ name: rows[0].name, email: rows[0].email });

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Addresses
router.get('/addresses', async (req, res) => {
  try {
    const [addresses] = await db.query('SELECT * FROM addresses WHERE user_id = ?', [req.user.id]);
    res.json({ success: true, addresses });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/addresses', async (req, res) => {
  try {
    const { full_name, street, city, state, pincode, phone, is_default } = req.body;
    if (is_default) await db.query('UPDATE addresses SET is_default=0 WHERE user_id=?', [req.user.id]);
    const [result] = await db.query(
      'INSERT INTO addresses (user_id, full_name, street, city, state, pincode, phone, is_default) VALUES (?,?,?,?,?,?,?,?)',
      [req.user.id, full_name, street, city, state, pincode, phone, is_default ? 1 : 0]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete('/addresses/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM addresses WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({ success: true, message: 'Address deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
