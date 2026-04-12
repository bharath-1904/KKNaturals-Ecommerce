const router = require('express').Router();
const db = require('../config/db');
const { verifyToken, adminOnly } = require('../middleware/auth');
const { getAllOrders, updateOrderStatus } = require('../controllers/orderController');

router.use(verifyToken, adminOnly);

// Dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    const [[{ totalUsers }]] = await db.query('SELECT COUNT(*) AS totalUsers FROM users WHERE role = "user"');
    const [[{ totalOrders }]] = await db.query('SELECT COUNT(*) AS totalOrders FROM orders');
    const [[{ totalRevenue }]] = await db.query('SELECT COALESCE(SUM(total_amount),0) AS totalRevenue FROM orders WHERE status != "cancelled"');
    const [[{ totalProducts }]] = await db.query('SELECT COUNT(*) AS totalProducts FROM products');
    const [recentOrders] = await db.query(
      `SELECT o.id, o.total_amount, o.status, o.created_at, u.name AS customer_name
       FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 5`
    );
    const [topProducts] = await db.query(
      `SELECT p.name, p.emoji, SUM(oi.quantity) AS sold
       FROM order_items oi JOIN products p ON oi.product_id = p.id
       GROUP BY oi.product_id ORDER BY sold DESC LIMIT 5`
    );
    res.json({ success: true, stats: { totalUsers, totalOrders, totalRevenue, totalProducts }, recentOrders, topProducts });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Users management
router.get('/users', async (req, res) => {
  try {
    const [users] = await db.query('SELECT id, name, email, role, phone, created_at FROM users ORDER BY created_at DESC');
    res.json({ success: true, users });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
    res.json({ success: true, message: 'User role updated' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/users/:id', async (req, res) => {
  try {
    const { name, email, phone, role } = req.body;
    if (!name || !email) return res.status(400).json({ success: false, message: 'Name and email are required' });
    const [existing] = await db.query('SELECT id FROM users WHERE email = ? AND id != ?', [email, req.params.id]);
    if (existing.length > 0) return res.status(400).json({ success: false, message: 'Email already in use by another account' });
    await db.query('UPDATE users SET name = ?, email = ?, phone = ?, role = ? WHERE id = ?',
      [name.trim(), email.trim(), phone || null, role || 'user', req.params.id]);
    const [[updated]] = await db.query('SELECT id, name, email, role, phone, created_at FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'User updated successfully', user: updated });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete('/users/:id', async (req, res) => {
  const conn = await db.getConnection();
  try {
    const [[target]] = await conn.query('SELECT role FROM users WHERE id = ?', [req.params.id]);
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });
    if (target.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot delete an admin user' });

    await conn.beginTransaction();

    // Delete all related data in correct order to avoid FK constraint errors
    const uid = req.params.id;

    // 1. reviews
    await conn.query('DELETE FROM reviews WHERE user_id = ?', [uid]).catch(() => {});
    // 2. wishlist
    await conn.query('DELETE FROM wishlist WHERE user_id = ?', [uid]).catch(() => {});
    // 3. cart items
    await conn.query('DELETE FROM cart WHERE user_id = ?', [uid]).catch(() => {});
    // 4. order items (via orders belonging to this user)
    const [userOrders] = await conn.query('SELECT id FROM orders WHERE user_id = ?', [uid]);
    if (userOrders.length > 0) {
      const orderIds = userOrders.map(o => o.id);
      await conn.query(`DELETE FROM order_items WHERE order_id IN (${orderIds.map(() => '?').join(',')})`, orderIds).catch(() => {});
    }
    // 5. orders
    await conn.query('DELETE FROM orders WHERE user_id = ?', [uid]).catch(() => {});
    // 6. password reset tokens (if table exists)
    await conn.query('DELETE FROM password_resets WHERE email = (SELECT email FROM users WHERE id = ?)', [uid]).catch(() => {});
    // 7. finally delete the user
    await conn.query('DELETE FROM users WHERE id = ?', [uid]);

    await conn.commit();
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

// Orders management
router.get('/orders',         getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);

module.exports = router;
