-- ============================================
--  eCommerce Database Schema
--  DB: MySQL (XAMPP)
--  Run this in phpMyAdmin or MySQL CLI
-- ============================================

CREATE DATABASE IF NOT EXISTS ecommerce_db;
USE ecommerce_db;

-- ─── USERS ──────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  phone VARCHAR(20),
  avatar VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── CATEGORIES ─────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(10) DEFAULT '📦',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── PRODUCTS ───────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  category_id INT,
  stock INT DEFAULT 0,
  image_url LONGTEXT,
  emoji VARCHAR(10) DEFAULT '📦',
  badge VARCHAR(50),
  rating DECIMAL(3,2) DEFAULT 0.00,
  review_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- ─── ADDRESSES ──────────────────────────────
CREATE TABLE IF NOT EXISTS addresses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  full_name VARCHAR(100),
  street VARCHAR(255),
  city VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(10),
  phone VARCHAR(20),
  is_default BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─── CART ───────────────────────────────────
CREATE TABLE IF NOT EXISTS cart (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_cart_item (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ─── WISHLIST ───────────────────────────────
CREATE TABLE IF NOT EXISTS wishlist (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_wishlist_item (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ─── ORDERS ─────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  discount DECIMAL(10,2) DEFAULT 0.00,
  status ENUM('pending','confirmed','shipped','delivered','cancelled') DEFAULT 'pending',
  payment_method ENUM('cod','upi','card') DEFAULT 'cod',
  payment_status ENUM('pending','paid','failed') DEFAULT 'pending',
  courier_name VARCHAR(100) DEFAULT NULL,
  docket_number VARCHAR(100) DEFAULT NULL,
  address_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (address_id) REFERENCES addresses(id) ON DELETE SET NULL
);

-- ─── ORDER ITEMS ────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- ─── REVIEWS ────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ─── COUPONS ────────────────────────────────
CREATE TABLE IF NOT EXISTS coupons (
  id INT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(50) UNIQUE NOT NULL,
  discount_percent INT NOT NULL,
  max_uses INT DEFAULT 100,
  used_count INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  expires_at DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── CONTACT MESSAGES ───────────────────────
CREATE TABLE IF NOT EXISTS contact_messages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  subject VARCHAR(200),
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
--  SEED DATA
-- ============================================

-- Admin user (password: admin123)
-- Hash generated fresh with bcrypt rounds=10
INSERT INTO users (name, email, password, role, phone) VALUES
('Admin User', 'admin@shop.com', '$2a$10$TA3zUGe/0oe94/UyyEYcC.vZ/F/hfRrByBFoKmkzQ8cGyZ5AtVU2u', 'admin', '9999999999'),
('Nivedha S', 'nivedha@shop.com', '$2a$10$TA3zUGe/0oe94/UyyEYcC.vZ/F/hfRrByBFoKmkzQ8cGyZ5AtVU2u', 'user', '9876543210'),
('Ravi Kumar', 'ravi@shop.com', '$2a$10$TA3zUGe/0oe94/UyyEYcC.vZ/F/hfRrByBFoKmkzQ8cGyZ5AtVU2u', 'user', '9123456789');

-- Categories
INSERT INTO categories (name, icon) VALUES
('Electronics', '📱'),
('Fashion', '👗'),
('Grocery', '🛒'),
('Home & Living', '🏠'),
('Beauty', '💄'),
('Books', '📚'),
('Sports', '⚽'),
('Toys', '🧸');

-- Products
INSERT INTO products (name, description, price, original_price, category_id, stock, emoji, badge, rating, review_count) VALUES
('Wireless Earbuds Pro', 'Premium sound quality with active noise cancellation. 30-hour battery life with charging case.', 1299.00, 1999.00, 1, 50, '🎧', 'HOT', 4.5, 128),
('Smart Watch Series 5', 'Track fitness, receive notifications, and more with this premium smartwatch.', 3499.00, 4999.00, 1, 30, '⌚', 'NEW', 4.8, 256),
('Bluetooth Speaker', 'Portable waterproof speaker with 360-degree sound and 20hr battery.', 2199.00, 2999.00, 1, 45, '🔊', 'TOP', 4.7, 312),
('Running Shoes', 'Lightweight and breathable shoes perfect for running and daily workouts.', 899.00, 1299.00, 2, 80, '👟', 'SALE', 4.3, 89),
('Backpack Pro 30L', 'Spacious laptop backpack with USB charging port and anti-theft design.', 1599.00, 2199.00, 2, 60, '🎒', '', 4.6, 74),
('Sunglasses UV400', 'Polarized UV400 protection sunglasses with lightweight frame.', 599.00, 999.00, 2, 100, '🕶️', '50% OFF', 4.2, 43),
('Basmati Rice 5kg', 'Premium aged basmati rice, long grain, aromatic.', 349.00, 450.00, 3, 200, '🍚', '', 4.4, 67),
('Organic Green Tea', 'Pure organic green tea leaves from Darjeeling hills, 250g.', 299.00, 399.00, 3, 150, '🍵', 'ORGANIC', 4.6, 93),
('Scented Candle Set', 'Set of 4 premium scented candles - lavender, vanilla, rose, sandalwood.', 799.00, 1199.00, 4, 40, '🕯️', 'NEW', 4.5, 55),
('Laptop Stand', 'Adjustable aluminum laptop stand with foldable design and anti-slip pads.', 1099.00, 1499.00, 4, 70, '💻', '', 4.7, 88),
('Face Serum Vitamin C', 'Brightening vitamin C serum with hyaluronic acid for glowing skin.', 549.00, 899.00, 5, 90, '✨', 'BESTSELLER', 4.4, 142),
('Lipstick Matte Set', 'Long-lasting matte lipstick set of 6 shades.', 499.00, 799.00, 5, 120, '💄', '', 4.3, 78);

-- Coupons
INSERT INTO coupons (code, discount_percent, max_uses) VALUES
('SAVE10', 10, 500),
('FIRST20', 20, 100),
('SUMMER50', 50, 50);

-- ============================================
--  USEFUL VIEWS
-- ============================================

CREATE OR REPLACE VIEW order_summary AS
SELECT
  o.id AS order_id,
  u.name AS customer_name,
  u.email,
  o.total_amount,
  o.status,
  o.payment_method,
  o.created_at,
  COUNT(oi.id) AS item_count
FROM orders o
JOIN users u ON o.user_id = u.id
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id;

SELECT 'Database setup complete! ✅' AS message;
