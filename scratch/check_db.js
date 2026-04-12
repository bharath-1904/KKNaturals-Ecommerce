const db = require('./backend/config/db');

async function test() {
  try {
    const [rows] = await db.query('DESCRIBE orders');
    console.log('Orders table structure:');
    console.table(rows);
    
    const [orders] = await db.query('SELECT id, status, courier_name, docket_number FROM orders');
    console.log('Recent orders:');
    console.table(orders);
    
    process.exit(0);
  } catch (err) {
    console.error('Test failed:', err.message);
    process.exit(1);
  }
}

test();
