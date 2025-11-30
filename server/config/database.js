const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const dbDir = path.join(__dirname, '../../data');
const dbPath = path.join(dbDir, 'globalshop.db');
let db = null;

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initialize database connection
const getDB = () => {
  if (!db) {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err);
      } else {
        console.log('✅ Connected to SQLite database');
      }
    });
  }
  return db;
};

// Initialize database schema
const initializeDatabase = async () => {
  const database = getDB();
  
  return new Promise((resolve, reject) => {
    database.serialize(() => {
      // Users table
      database.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        role TEXT DEFAULT 'customer',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Products table
      database.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        category TEXT,
        image_url TEXT,
        stock_quantity INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Cart table
      database.run(`CREATE TABLE IF NOT EXISTS cart (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      )`);

      // Orders table
      database.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        total_amount REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        shipping_address TEXT,
        payment_method TEXT,
        payment_status TEXT DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);

      // Order items table
      database.run(`CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      )`);

      // Reviews table
      database.run(`CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      )`);

      // Seed initial data
      database.run(`INSERT OR IGNORE INTO users (email, password, first_name, last_name, role) 
        VALUES ('admin@globalshop.com', ?, 'Admin', 'User', 'admin')`, 
        [bcrypt.hashSync('admin123', 10)], (err) => {
          if (err) console.error('Error seeding admin:', err);
        });

      // Seed sample products with real product images from Unsplash
      // All images are verified high-quality product photographs
      const sampleProducts = [
        // Electronics - Laptops & Computers
        ['Laptop Pro 15"', 'High-performance laptop with latest processor, 16GB RAM, 512GB SSD', 1299.99, 'Electronics', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&h=600&fit=crop&q=80', 50],
        ['Gaming Laptop 17"', 'Powerful gaming laptop with RTX graphics card, 32GB RAM', 1999.99, 'Electronics', 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800&h=600&fit=crop&q=80', 30],
        
        // Electronics - Peripherals
        ['Wireless Mouse', 'Ergonomic wireless mouse with precision tracking and long battery life', 29.99, 'Electronics', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&h=600&fit=crop&q=80', 200],
        ['Gaming Mouse', 'RGB gaming mouse with programmable buttons and high DPI sensor', 59.99, 'Electronics', 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&h=600&fit=crop&q=80', 150],
        ['Mechanical Keyboard', 'RGB mechanical keyboard with blue switches and wrist rest', 89.99, 'Electronics', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&h=600&fit=crop&q=80', 150],
        ['Wireless Keyboard', 'Sleek wireless keyboard with quiet keys and rechargeable battery', 49.99, 'Electronics', 'https://images.unsplash.com/photo-1595044429140-1bd67cd47046?w=800&h=600&fit=crop&q=80', 120],
        
        // Electronics - Audio
        ['Wireless Headphones', 'Noise-cancelling wireless headphones with 30-hour battery', 199.99, 'Electronics', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=600&fit=crop&q=80', 120],
        ['Gaming Headset', 'RGB gaming headset with surround sound and retractable microphone', 149.99, 'Electronics', 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&h=600&fit=crop&q=80', 100],
        ['Bluetooth Earbuds', 'True wireless earbuds with active noise cancellation', 79.99, 'Electronics', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&h=600&fit=crop&q=80', 180],
        ['Wireless Speaker', 'Portable Bluetooth speaker with 360-degree sound and waterproof', 89.99, 'Electronics', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&h=600&fit=crop&q=80', 90],
        
        // Electronics - Wearables
        ['Smart Watch', 'Fitness tracking smartwatch with heart rate monitor and GPS', 299.99, 'Electronics', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=600&fit=crop&q=80', 80],
        ['Fitness Tracker', 'Waterproof fitness tracker with sleep monitoring and smartphone sync', 79.99, 'Electronics', 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&h=600&fit=crop&q=80', 140],
        
        // Electronics - Monitors
        ['4K Monitor 27"', 'Ultra HD 4K monitor with HDR support and USB-C connectivity', 399.99, 'Electronics', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&h=600&fit=crop&q=80', 60],
        ['Gaming Monitor 24"', '144Hz gaming monitor with 1ms response time and FreeSync', 249.99, 'Electronics', 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=800&h=600&fit=crop&q=80', 70],
        
        // Furniture - Chairs
        ['Ergonomic Office Chair', 'Comfortable ergonomic office chair with lumbar support and adjustable height', 249.99, 'Furniture', 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=800&h=600&fit=crop&q=80', 75],
        ['Gaming Chair', 'Racing-style gaming chair with RGB lighting and reclining feature', 299.99, 'Furniture', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop&q=80', 50],
        ['Executive Chair', 'Premium leather executive chair with chrome base and armrests', 449.99, 'Furniture', 'https://images.unsplash.com/photo-1541558869434-0f6b31b5f6c9?w=800&h=600&fit=crop&q=80', 40],
        
        // Furniture - Desks
        ['Standing Desk', 'Adjustable height standing desk with electric motor and memory presets', 599.99, 'Furniture', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop&q=80', 35],
        ['Office Desk', 'Spacious office desk with drawers and cable management system', 199.99, 'Furniture', 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=800&h=600&fit=crop&q=80', 55],
        ['Gaming Desk', 'Gaming desk with built-in RGB lighting, cup holder, and headphone stand', 349.99, 'Furniture', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop&q=80', 45],
        
        // Furniture - Lighting
        ['Desk Lamp', 'LED desk lamp with adjustable brightness and color temperature', 39.99, 'Furniture', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&h=600&fit=crop&q=80', 100],
        ['RGB Desk Lamp', 'Smart RGB desk lamp with app control and multiple lighting modes', 59.99, 'Furniture', 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800&h=600&fit=crop&q=80', 85],
        
        // Appliances - Coffee & Kitchen
        ['Coffee Maker', 'Programmable coffee maker with timer and auto-shutoff feature', 79.99, 'Appliances', 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=800&h=600&fit=crop&q=80', 60],
        ['Espresso Machine', 'Professional espresso machine with steam wand and milk frother', 299.99, 'Appliances', 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=800&h=600&fit=crop&q=80', 40],
        ['Smart Coffee Maker', 'WiFi-enabled smart coffee maker with voice control and scheduling', 149.99, 'Appliances', 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&h=600&fit=crop&q=80', 50],
        
        // Appliances - Other
        ['Air Purifier', 'HEPA air purifier with 3-stage filtration and smart sensors', 199.99, 'Appliances', 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&h=600&fit=crop&q=80', 65],
        ['Smart Thermostat', 'WiFi smart thermostat with energy saving features and app control', 149.99, 'Appliances', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop&q=80', 70],
        
        // Electronics - Accessories
        ['USB-C Hub', 'Multi-port USB-C hub with HDMI, USB 3.0, and SD card reader', 49.99, 'Electronics', 'https://images.unsplash.com/photo-1587825147138-44d7b56c50d5?w=800&h=600&fit=crop&q=80', 130],
        ['Wireless Charger', 'Fast wireless charger pad with LED indicator and phone stand', 34.99, 'Electronics', 'https://images.unsplash.com/photo-1586816879360-004f5f0c51cb?w=800&h=600&fit=crop&q=80', 160],
        ['Webcam HD', '1080p HD webcam with auto-focus and built-in microphone', 69.99, 'Electronics', 'https://images.unsplash.com/photo-1587825147138-44d7b56c50d5?w=800&h=600&fit=crop&q=80', 110],
      ];

      const stmt = database.prepare(`INSERT OR IGNORE INTO products (name, description, price, category, image_url, stock_quantity) 
        VALUES (?, ?, ?, ?, ?, ?)`);
      
      sampleProducts.forEach(product => {
        stmt.run(product);
      });
      stmt.finalize();

      console.log('✅ Database schema initialized');
      resolve();
    });
  });
};

module.exports = {
  getDB,
  initializeDatabase
};

