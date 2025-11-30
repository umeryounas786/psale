const express = require('express');
const router = express.Router();
const { getDB } = require('../config/database');
const { authenticate } = require('../middleware/auth');

// All cart routes require authentication
router.use(authenticate);

// Get cart items
router.get('/', (req, res) => {
  const db = getDB();
  
  db.all(
    `SELECT c.*, p.name, p.price, p.image_url, p.stock_quantity,
     (c.quantity * p.price) as subtotal
     FROM cart c
     JOIN products p ON c.product_id = p.id
     WHERE c.user_id = ?`,
    [req.user.id],
    (err, items) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      const total = items.reduce((sum, item) => sum + item.subtotal, 0);
      res.json({ items, total: total.toFixed(2) });
    }
  );
});

// Add item to cart
router.post('/', (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const db = getDB();

  if (!productId) {
    return res.status(400).json({ error: 'Product ID is required' });
  }

  // Check if item already in cart
  db.get(
    'SELECT * FROM cart WHERE user_id = ? AND product_id = ?',
    [req.user.id, productId],
    (err, existingItem) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (existingItem) {
        // Update quantity
        db.run(
          'UPDATE cart SET quantity = quantity + ? WHERE id = ?',
          [quantity, existingItem.id],
          function(err) {
            if (err) {
              return res.status(500).json({ error: 'Failed to update cart' });
            }
            res.json({ message: 'Cart updated successfully' });
          }
        );
      } else {
        // Add new item
        db.run(
          'INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
          [req.user.id, productId, quantity],
          function(err) {
            if (err) {
              return res.status(500).json({ error: 'Failed to add to cart' });
            }
            res.json({ message: 'Item added to cart successfully' });
          }
        );
      }
    }
  );
});

// Update cart item quantity
router.put('/:id', (req, res) => {
  const { quantity } = req.body;
  const db = getDB();

  if (!quantity || quantity < 1) {
    return res.status(400).json({ error: 'Valid quantity is required' });
  }

  db.run(
    'UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?',
    [quantity, req.params.id, req.user.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Cart item not found' });
      }

      res.json({ message: 'Cart item updated successfully' });
    }
  );
});

// Remove item from cart
router.delete('/:id', (req, res) => {
  const db = getDB();
  
  db.run(
    'DELETE FROM cart WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Cart item not found' });
      }

      res.json({ message: 'Item removed from cart' });
    }
  );
});

// Clear cart
router.delete('/', (req, res) => {
  const db = getDB();
  
  db.run('DELETE FROM cart WHERE user_id = ?', [req.user.id], (err) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json({ message: 'Cart cleared successfully' });
  });
});

module.exports = router;

