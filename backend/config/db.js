const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ecommerce_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Allow large base64 image payloads (64 MB)
  maxAllowedPacket: 67108864,
});

const db = pool.promise();

// Test connection + auto-fix image_url column
pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ MySQL connection failed:', err.message);
  } else {
    console.log('✅ MySQL connected successfully');
    // Increase max_allowed_packet for this session (handles large base64 images)
    connection.query(`SET GLOBAL max_allowed_packet = 67108864`, () => {});
    connection.query(`SET SESSION max_allowed_packet = 67108864`, () => {});
    // Auto-fix: ensure image_url columns are LONGTEXT
    connection.query(`ALTER TABLE products MODIFY COLUMN image_url LONGTEXT`, () => {});
    connection.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS specifications LONGTEXT DEFAULT NULL`, (err) => {
      if (!err) console.log('✅ products.specifications column ready');
    });
    connection.query(`ALTER TABLE categories MODIFY COLUMN icon VARCHAR(10) DEFAULT NULL`, () => {});
    connection.query(`ALTER TABLE categories ADD COLUMN IF NOT EXISTS image_url LONGTEXT`, (err) => {
      if (!err) console.log('✅ categories.image_url column ready');
    });
    // Forgot password token columns
    connection.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255) DEFAULT NULL`, () => {});
    connection.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expires DATETIME DEFAULT NULL`, (err) => {
      if (!err) console.log('✅ users.reset_token columns ready');
    });
    // Order tracking columns
    connection.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS courier_name VARCHAR(100) DEFAULT NULL`, () => {});
    connection.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS docket_number VARCHAR(100) DEFAULT NULL`, (err) => {
      if (!err) console.log('✅ orders.tracking columns ready');
    });
    // Banners table
    connection.query(`
      CREATE TABLE IF NOT EXISTS banners (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tag VARCHAR(100) NOT NULL DEFAULT '',
        title VARCHAR(200) NOT NULL DEFAULT '',
        subtitle VARCHAR(200) DEFAULT '',
        emoji VARCHAR(20) DEFAULT '🛍️',
        color ENUM('pink','green','purple','blue','orange','yellow') DEFAULT 'pink',
        link_url VARCHAR(255) DEFAULT '/products',
        is_active TINYINT(1) DEFAULT 1,
        sort_order INT DEFAULT 0,
        image_url LONGTEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (!err) {
        console.log('✅ banners table ready');
        // Add image_url column safely
        connection.query(`ALTER TABLE banners ADD COLUMN image_url LONGTEXT DEFAULT NULL`, (e) => {
          if (!e || e.code === 'ER_DUP_FIELDNAME') console.log('✅ banners.image_url column ready');
          else console.error('banners image_url column error:', e.message);
        });
        // Add text_color column safely
        connection.query(`ALTER TABLE banners ADD COLUMN text_color VARCHAR(20) DEFAULT '#ffffff'`, (e) => {
          if (!e || e.code === 'ER_DUP_FIELDNAME') console.log('✅ banners.text_color column ready');
          else console.error('banners text_color column error:', e.message);
        });
        connection.query(`SELECT COUNT(*) as cnt FROM banners`, (err2, rows) => {
          if (!err2 && rows[0].cnt === 0) {
            connection.query(`
              INSERT INTO banners (tag, title, subtitle, emoji, color, link_url, sort_order) VALUES
              ('NEW ARRIVALS', 'Fashion Collection', '500+ Styles', '👗', 'pink', '/products', 1),
              ('FRESH DEALS', 'Grocery Essentials', 'Free Delivery', '🥦', 'green', '/products', 2),
              ('UP TO 50% OFF', 'Electronics', 'Limited Time', '📱', 'purple', '/products', 3)
            `, () => console.log('✅ Default banners seeded'));
          }
        });
      }
    });
    // Hero settings table (key-value store for hero banner)
    connection.query(`
      CREATE TABLE IF NOT EXISTS hero_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        setting_key VARCHAR(100) UNIQUE NOT NULL,
        setting_value TEXT DEFAULT ''
      )
    `, (err) => {
      if (!err) {
        console.log('✅ hero_settings table ready');
        const defaults = [
          ['hero_tag',    'Summer Sale 2026'],
          ['hero_h1',     'Shop Smarter,'],
          ['hero_h1_sub', 'Live Better'],
          ['hero_desc',   'Discover thousands of products at unbeatable prices. Free delivery on orders above ₹499.'],
          ['hero_btn1',   'Shop Now'],
          ['hero_btn1_link', '/products'],
          ['hero_btn2',   'New Arrivals'],
          ['hero_btn2_link', '/products?sort=newest'],
          ['hero_stat1_num', '50K+'], ['hero_stat1_label', 'Products'],
          ['hero_stat2_num', '10K+'], ['hero_stat2_label', 'Brands'],
          ['hero_stat3_num', 'Free'], ['hero_stat3_label', 'Delivery'],
          ['hero_color1', '#50C878'],
          ['hero_color2', '#3aa860'],
          ['hero_image', ''],
          ['hero_bg_image', ''],
          ['hero_mobile_bg_image', ''],
          ['hero_text_color', '#ffffff'],
          ['hero_sub_color', '#FFD700'],
          ['hero_desc_color', 'rgba(255,255,255,0.85)'],
        ];
        defaults.forEach(([k, v]) => {
          connection.query(`INSERT IGNORE INTO hero_settings (setting_key, setting_value) VALUES (?, ?)`, [k, v], () => {});
        });
      }
    });
    // Slider images table
    connection.query(`
      CREATE TABLE IF NOT EXISTS slider_images (
        id INT AUTO_INCREMENT PRIMARY KEY,
        image_url LONGTEXT NOT NULL,
        title VARCHAR(200) DEFAULT '',
        subtitle VARCHAR(200) DEFAULT '',
        link_url VARCHAR(255) DEFAULT '/products',
        is_active TINYINT(1) DEFAULT 1,
        sort_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (!err) console.log('✅ slider_images table ready');
    });
    connection.query(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        subject VARCHAR(200),
        message TEXT NOT NULL,
        is_read TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (!err) console.log('✅ contact_messages table ready');
    });
    console.log('✅ DB columns auto-fixed');
    connection.release();
  }
});

module.exports = db;
