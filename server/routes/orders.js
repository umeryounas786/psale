const express = require('express');
const router = express.Router();
const { getDB } = require('../config/database');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

// Create order from cart
router.post('/', (req, res) => {
  const { shippingAddress, paymentMethod } = req.body;
  const db = getDB();

  if (!shippingAddress || !paymentMethod) {
    return res.status(400).json({ error: 'Shipping address and payment method are required' });
  }

  // Get cart items
  db.all(
    `SELECT c.*, p.price, p.name, p.stock_quantity
     FROM cart c
     JOIN products p ON c.product_id = p.id
     WHERE c.user_id = ?`,
    [req.user.id],
    (err, cartItems) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (cartItems.length === 0) {
        return res.status(400).json({ error: 'Cart is empty' });
      }

      // Check stock availability
      for (const item of cartItems) {
        if (item.quantity > item.stock_quantity) {
          return res.status(400).json({ 
            error: `Insufficient stock for ${item.name}. Available: ${item.stock_quantity}` 
          });
        }
      }

      // Calculate total
      const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

      // Create order
      db.run(
        `INSERT INTO orders (user_id, total_amount, shipping_address, payment_method, status, payment_status)
         VALUES (?, ?, ?, ?, 'pending', 'pending')`,
        [req.user.id, totalAmount, shippingAddress, paymentMethod],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Failed to create order' });
          }

          const orderId = this.lastID;

          // Create order items and update stock
          const stmt = db.prepare(
            'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)'
          );

          const updateStmt = db.prepare(
            'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?'
          );

          cartItems.forEach(item => {
            stmt.run(orderId, item.product_id, item.quantity, item.price);
            updateStmt.run(item.quantity, item.product_id);
          });

          stmt.finalize();
          updateStmt.finalize();

          // Clear cart
          db.run('DELETE FROM cart WHERE user_id = ?', [req.user.id], (err) => {
            if (err) {
              console.error('Error clearing cart:', err);
            }
          });

          res.status(201).json({
            message: 'Order created successfully',
            orderId,
            totalAmount
          });
        }
      );
    }
  );
});

// Get user orders
router.get('/', (req, res) => {
  const db = getDB();
  
  db.all(
    `SELECT o.*, 
     (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
     FROM orders o
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC`,
    [req.user.id],
    (err, orders) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json(orders);
    }
  );
});

// Get single order with items
router.get('/:id', (req, res) => {
  const db = getDB();
  
  db.get(
    'SELECT * FROM orders WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    (err, order) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Get order items
      db.all(
        `SELECT oi.*, p.name, p.image_url
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`,
        [req.params.id],
        (err, items) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }

          res.json({ ...order, items });
        }
      );
    }
  );
});

// Update order status (for admin or user cancellation)
router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  const db = getDB();
  const userId = req.user.id;
  const userRole = req.user.role;

  // Check if user owns the order or is admin
  db.get(
    'SELECT * FROM orders WHERE id = ?',
    [req.params.id],
    (err, order) => {
      if (err || !order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      if (order.user_id !== userId && userRole !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }

      db.run(
        'UPDATE orders SET status = ? WHERE id = ?',
        [status, req.params.id],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Failed to update order' });
          }

          res.json({ message: 'Order status updated successfully' });
        }
      );
    }
  );
});

module.exports = router;

