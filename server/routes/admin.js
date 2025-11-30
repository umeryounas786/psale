const express = require('express');
const router = express.Router();
const { getDB } = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.use(authorize('admin'));

// Get dashboard analytics
router.get('/dashboard', (req, res) => {
  const db = getDB();

  const analytics = {};

  // Total users
  db.get('SELECT COUNT(*) as count FROM users WHERE role = "customer"', [], (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    analytics.totalUsers = result.count;

    // Total products
    db.get('SELECT COUNT(*) as count FROM products', [], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      analytics.totalProducts = result.count;

      // Total orders
      db.get('SELECT COUNT(*) as count FROM orders', [], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        analytics.totalOrders = result.count;

        // Total revenue
        db.get('SELECT SUM(total_amount) as revenue FROM orders WHERE status != "cancelled"', [], (err, result) => {
          if (err) return res.status(500).json({ error: 'Database error' });
          analytics.totalRevenue = result.revenue || 0;

          // Orders by status
          db.all(
            'SELECT status, COUNT(*) as count FROM orders GROUP BY status',
            [],
            (err, statusCounts) => {
              if (err) return res.status(500).json({ error: 'Database error' });
              analytics.ordersByStatus = statusCounts;

              // Recent orders
              db.all(
                `SELECT o.*, u.email, u.first_name, u.last_name
                 FROM orders o
                 JOIN users u ON o.user_id = u.id
                 ORDER BY o.created_at DESC
                 LIMIT 10`,
                [],
                (err, recentOrders) => {
                  if (err) return res.status(500).json({ error: 'Database error' });
                  analytics.recentOrders = recentOrders;

                  res.json(analytics);
                }
              );
            }
          );
        });
      });
    });
  });
});

// Get all orders
router.get('/orders', (req, res) => {
  const db = getDB();
  
  db.all(
    `SELECT o.*, u.email, u.first_name, u.last_name
     FROM orders o
     JOIN users u ON o.user_id = u.id
     ORDER BY o.created_at DESC`,
    [],
    (err, orders) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json(orders);
    }
  );
});

// Update order status
router.patch('/orders/:id/status', (req, res) => {
  const { status } = req.body;
  const db = getDB();

  db.run(
    'UPDATE orders SET status = ? WHERE id = ?',
    [status, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Order not found' });
      }

      res.json({ message: 'Order status updated successfully' });
    }
  );
});

// Product management
router.post('/products', (req, res) => {
  const { name, description, price, category, imageUrl, stockQuantity } = req.body;
  const db = getDB();

  if (!name || !price || !category) {
    return res.status(400).json({ error: 'Name, price, and category are required' });
  }

  db.run(
    'INSERT INTO products (name, description, price, category, image_url, stock_quantity) VALUES (?, ?, ?, ?, ?, ?)',
    [name, description || null, price, category, imageUrl || null, stockQuantity || 0],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create product' });
      }

      res.status(201).json({ message: 'Product created successfully', productId: this.lastID });
    }
  );
});

router.put('/products/:id', (req, res) => {
  const { name, description, price, category, imageUrl, stockQuantity } = req.body;
  const db = getDB();

  db.run(
    'UPDATE products SET name = ?, description = ?, price = ?, category = ?, image_url = ?, stock_quantity = ? WHERE id = ?',
    [name, description, price, category, imageUrl, stockQuantity, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Product not found' });
      }

      res.json({ message: 'Product updated successfully' });
    }
  );
});

router.delete('/products/:id', (req, res) => {
  const db = getDB();

  db.run('DELETE FROM products WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  });
});

module.exports = router;

