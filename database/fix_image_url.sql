-- Run this in phpMyAdmin to fix the image_url column
-- so that base64 images (large data) can be stored

USE ecommerce_db;

ALTER TABLE products MODIFY image_url LONGTEXT;

-- Verify the change
DESCRIBE products;
