const db = require('../config/db');
const https = require('https');
const { sendOrderConfirmationEmail, sendOrderCancelEmail, sendOrderStatusEmail } = require('../utils/emailService');

// ─── Telegram Notification ────────────────────
async function sendTelegramMessage(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId || chatId === 'YOUR_CHAT_ID_HERE') return;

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
    req.on('error', (e) => { console.error('Telegram request error:', e.message); resolve(); });
    req.write(body);
    req.end();
  });
}

// POST /api/orders  (place order from cart)
exports.placeOrder = async (req, res) => {
  const conn = await (await require('../config/db')).getConnection();
  try {
    await conn.beginTransaction();
    const { payment_method = 'cod', address_id, coupon_code } = req.body;
    const userId = req.user.id;

    // Get cart items
    const [cartItems] = await conn.query(
      `SELECT c.quantity, p.id AS product_id, p.price, p.stock, p.name
       FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?`,
      [userId]
    );
    if (cartItems.length === 0) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // Check stock — only block if stock is explicitly set AND insufficient
    for (const item of cartItems) {
      if (item.stock !== null && item.stock !== undefined && item.stock < item.quantity) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: `Only ${item.stock} unit(s) left for ${item.name}` });
      }
    }

    let total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    let discount = 0;

    // Apply coupon
    if (coupon_code) {
      const [coupon] = await conn.query(
        'SELECT * FROM coupons WHERE code = ? AND is_active = 1 AND (expires_at IS NULL OR expires_at >= CURDATE()) AND used_count < max_uses',
        [coupon_code]
      );
      if (coupon.length > 0) {
        discount = (total * coupon[0].discount_percent) / 100;
        await conn.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?', [coupon[0].id]);
      }
    }

    const finalTotal = total - discount;

    // Create order
    const [orderResult] = await conn.query(
      'INSERT INTO orders (user_id, total_amount, discount, payment_method, address_id) VALUES (?, ?, ?, ?, ?)',
      [userId, finalTotal.toFixed(2), discount.toFixed(2), payment_method, address_id || null]
    );
    const orderId = orderResult.insertId;

    // Insert order items & update stock
    for (const item of cartItems) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    // Clear cart
    await conn.query('DELETE FROM cart WHERE user_id = ?', [userId]);
    await conn.commit();

    // ─── Get user + address for Telegram ──────
    try {
      const [[user]] = await db.query('SELECT name, email, phone FROM users WHERE id = ?', [userId]);

      let addressText = 'Address not provided';
      if (address_id) {
        const [[addr]] = await db.query('SELECT * FROM addresses WHERE id = ?', [address_id]);
        if (addr) addressText = `${addr.full_name}, ${addr.street}, ${addr.city}, ${addr.state} - ${addr.pincode}\n📞 ${addr.phone}`;
      }

      const itemLines = cartItems.map(i =>
        `  • ${i.name} x${i.quantity}  →  ₹${(i.price * i.quantity).toLocaleString('en-IN')}`
      ).join('\n');

      const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

      const msg =
`🛒 <b>New Order Received!</b>

🆔 <b>Order ID:</b> #${orderId}
🕐 <b>Time:</b> ${now}

👤 <b>Customer:</b> ${user?.name || 'N/A'}
📧 <b>Email:</b> ${user?.email || 'N/A'}
📞 <b>Phone:</b> ${user?.phone || 'N/A'}

📦 <b>Items:</b>
${itemLines}

📍 <b>Delivery Address:</b>
${addressText}

💵 <b>Payment:</b> Cash on Delivery
${discount > 0 ? `🎟️ <b>Discount:</b> ₹${discount.toFixed(2)}\n` : ''}💰 <b>Total Amount:</b> ₹${finalTotal.toFixed(2)}

✅ <b>Status:</b> Order Confirmed`;

      await sendTelegramMessage(msg);

      // ─── Low Stock Alert ───────────────────────
      // Re-fetch current stock from DB after commit
      const productIds = cartItems.map(i => i.product_id);
      const [updatedProducts] = await db.query(
        `SELECT id, name, stock FROM products WHERE id IN (${productIds.map(() => '?').join(',')})`,
        productIds
      );
      for (const p of updatedProducts) {
        const remaining = p.stock;
        // Alert if stock is tracked (not null) and below 5
        if (remaining !== null && remaining < 5) {
          const urgency = remaining <= 0 ? '🔴 OUT OF STOCK' : remaining <= 2 ? '🔴 CRITICAL STOCK' : '🟡 LOW STOCK';
          const stockText = remaining <= 0 ? 'OUT OF STOCK' : `${remaining} unit${remaining === 1 ? '' : 's'} left`;
          const alert =
`⚠️ <b>Low Stock Alert!</b>

${urgency}

📦 <b>Product:</b> ${p.name}
🔢 <b>Remaining Stock:</b> <b>${stockText}</b>

🛒 <i>Triggered by Order #${orderId}</i>
⏰ <i>${now}</i>

👉 Please restock this product immediately!`;
          await sendTelegramMessage(alert);
          console.log(`⚠️ Low stock alert → ${p.name} | stock: ${remaining}`);
        }
      }

      // ─── Order Confirmation Email ──────────────
      let addrText = 'Address not provided';
      if (address_id) {
        const [[addrRow]] = await db.query('SELECT * FROM addresses WHERE id = ?', [address_id]);
        if (addrRow) addrText = `${addrRow.full_name}, ${addrRow.street}, ${addrRow.city}, ${addrRow.state} - ${addrRow.pincode}`;
      }
      sendOrderConfirmationEmail(
        { name: user?.name, email: user?.email },
        { orderId, items: cartItems, total: finalTotal.toFixed(2), discount, address: addrText }
      );
    } catch (tgErr) {
      console.error('Notification error:', tgErr.message);
      // Don't fail the order if notifications fail
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully! 🎉',
      order_id: orderId,
      total: finalTotal.toFixed(2),
      discount: discount.toFixed(2),
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
};

// GET /api/orders  (user's orders)
exports.getMyOrders = async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*, COUNT(oi.id) AS item_count
       FROM orders o LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.user_id = ? GROUP BY o.id ORDER BY o.created_at DESC`,
      [req.user.id]
    );

    for (const order of orders) {
      const [items] = await db.query(
        `SELECT oi.*, p.name, p.image_url FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }

    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/orders/:id
exports.getOrderById = async (req, res) => {
  try {
    const [orders] = await db.query('SELECT * FROM orders WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!orders.length) return res.status(404).json({ success: false, message: 'Order not found' });

    const [items] = await db.query(
      `SELECT oi.*, p.name, p.image_url FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?`,
      [req.params.id]
    );
    res.json({ success: true, order: { ...orders[0], items } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ─── ADMIN ────────────────────────────────────
exports.getAllOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    let query = `SELECT o.*, u.name AS customer_name, u.email FROM orders o JOIN users u ON o.user_id = u.id`;
    const params = [];
    if (status) { query += ' WHERE o.status = ?'; params.push(status); }
    query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [orders] = await db.query(query, params);
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, courier_name, docket_number } = req.body;
    const orderId = req.params.id;

    if (status === 'shipped') {
      await db.query(
        'UPDATE orders SET status = ?, courier_name = ?, docket_number = ? WHERE id = ?',
        [status, courier_name || null, docket_number || null, orderId]
      );
    } else {
      await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
    }

    // ── Send status email to user (non-blocking) ──
    try {
      const [[order]] = await db.query(
        `SELECT o.*, u.name AS user_name, u.email AS user_email
         FROM orders o JOIN users u ON o.user_id = u.id
         WHERE o.id = ?`, [orderId]
      );
      const [items] = await db.query(
        `SELECT oi.quantity, p.name FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`, [orderId]
      );

      if (order && order.user_email) {
        await sendOrderStatusEmail(
          { name: order.user_name, email: order.user_email },
          { 
            orderId, 
            status, 
            total: order.total_amount, 
            items, 
            courier_name: order.courier_name, 
            docket_number: order.docket_number 
          }
        );
        console.log(`✅ Status email sent → ${order.user_email} [${status}]`);
      }
    } catch (emailErr) {
      console.error('Status email error:', emailErr.message);
      // Don't fail the status update if email fails
    }

    res.json({ success: true, message: `Order status updated to ${status}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/orders/:id/cancel  (user cancels their own order)
exports.cancelOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const orderId = req.params.id;

    // Only allow cancel if order is pending/confirmed
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [orderId, userId]
    );
    if (!orders.length) return res.status(404).json({ success: false, message: 'Order not found' });

    const order = orders[0];
    if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel an order that is already ${order.status}` });
    }

    // Get order items for stock restore + email
    const [items] = await db.query(
      `SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?`,
      [orderId]
    );

    // Restore stock
    for (const item of items) {
      await db.query('UPDATE products SET stock = stock + ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    // Mark as cancelled
    await db.query('UPDATE orders SET status = ? WHERE id = ?', ['cancelled', orderId]);

    // Send cancellation email (non-blocking)
    try {
      const [[user]] = await db.query('SELECT name, email FROM users WHERE id = ?', [userId]);
      sendOrderCancelEmail(
        { name: user?.name, email: user?.email },
        { orderId, total: order.total_amount, items }
      );
    } catch (e) {
      console.error('Cancel email error:', e.message);
    }

    res.json({ success: true, message: 'Order cancelled successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
