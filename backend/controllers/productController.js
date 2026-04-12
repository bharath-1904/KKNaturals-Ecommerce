const db = require('../config/db');
const https = require('https');

function sendTelegramMessage(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId || chatId === 'YOUR_CHAT_ID_HERE') return Promise.resolve();
  const body = JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' });
  return new Promise((resolve) => {
    const req = https.request({
      hostname: 'api.telegram.org',
      path: `/bot${token}/sendMessage`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (!parsed.ok) console.error('Telegram API error:', parsed.description);
        } catch (e) {}
        resolve();
      });
    });
    req.on('error', (e) => { console.error('Telegram error:', e.message); resolve(); });
    req.write(body); req.end();
  });
}

// GET /api/products  (with filters, search, pagination)
exports.getProducts = async (req, res) => {
  try {
    const { category, search, sort, minPrice, maxPrice, page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, c.name AS category_name, c.icon AS category_icon, c.image_url AS category_image_url
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (category) { query += ' AND p.category_id = ?'; params.push(category); }
    if (search) { query += ' AND (p.name LIKE ? OR p.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (minPrice) { query += ' AND p.price >= ?'; params.push(minPrice); }
    if (maxPrice) { query += ' AND p.price <= ?'; params.push(maxPrice); }

    if (sort === 'price_asc') query += ' ORDER BY p.price ASC';
    else if (sort === 'price_desc') query += ' ORDER BY p.price DESC';
    else if (sort === 'rating') query += ' ORDER BY p.rating DESC';
    else if (sort === 'newest') query += ' ORDER BY p.created_at DESC';
    else query += ' ORDER BY p.created_at DESC';

    const countQuery = query.replace(
      'SELECT p.*, c.name AS category_name, c.icon AS category_icon, c.image_url AS category_image_url',
      'SELECT COUNT(*) AS total'
    ).split('ORDER BY')[0];

    const [countResult] = await db.query(countQuery, params);
    const total = countResult[0].total;

    query += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [products] = await db.query(query, params);
    res.json({ success: true, products, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/products/:id
exports.getProduct = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, c.name AS category_name, c.icon AS category_icon, c.image_url AS category_image_url
       FROM products p LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ success: false, message: 'Product not found' });

    const [reviews] = await db.query(
      `SELECT r.*, u.name AS user_name FROM reviews r
       JOIN users u ON r.user_id = u.id WHERE r.product_id = ? ORDER BY r.created_at DESC`,
      [req.params.id]
    );

    res.json({ success: true, product: rows[0], reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/products  (admin)
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, original_price, category_id, stock, badge, image_url, specifications } = req.body;
    if (!name || !price)
      return res.status(400).json({ success: false, message: 'Name and price are required' });
    const specsJson = specifications ? JSON.stringify(specifications) : null;
    const [result] = await db.query(
      `INSERT INTO products (name, description, price, original_price, category_id, stock, badge, image_url, specifications)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, description, price, original_price || price, category_id || null, stock || 0, badge || null, image_url || null, specsJson]
    );
    res.status(201).json({ success: true, message: 'Product created', id: result.insertId });
  } catch (err) {
    console.error('createProduct error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/products/:id  (admin)
exports.updateProduct = async (req, res) => {
  try {
    const { name, description, price, original_price, category_id, stock, badge, image_url, specifications } = req.body;
    const specsJson = specifications ? JSON.stringify(specifications) : null;
    await db.query(
      `UPDATE products SET name=?, description=?, price=?, original_price=?, category_id=?, stock=?, badge=?, image_url=?, specifications=?
       WHERE id=?`,
      [name, description, price, original_price || price, category_id || null, stock, badge || null, image_url || null, specsJson, req.params.id]
    );

    // ── Low stock alert when admin sets stock below 5 ──
    if (stock !== null && stock !== undefined && Number(stock) < 5) {
      const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
      const urgency = Number(stock) === 0 ? '🔴 OUT OF STOCK' : Number(stock) <= 2 ? '🔴 CRITICAL' : '🟡 LOW STOCK';
      const alert =
`⚠️ <b>Low Stock Alert!</b>

${urgency}

📦 <b>Product:</b> ${name}
🔢 <b>Stock Updated To:</b> ${Number(stock) === 0 ? '<b>OUT OF STOCK</b>' : `<b>${stock} unit${Number(stock) === 1 ? '' : 's'}</b>`}

👨‍💼 <i>Updated manually by Admin</i>
⏰ <i>${now}</i>

👉 Please restock this product soon.`;
      sendTelegramMessage(alert).catch(() => {});
      console.log(`⚠️ Low stock alert sent for: ${name} (stock: ${stock})`);
    }

    res.json({ success: true, message: 'Product updated' });
  } catch (err) {
    console.error('updateProduct error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/products/:id  (admin)
exports.deleteProduct = async (req, res) => {
  try {
    await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
