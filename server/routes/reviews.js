const express = require('express');
const router = express.Router();
const { getDB } = require('../config/database');
const { authenticate } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

router.use(authenticate);

// Get reviews for a product
router.get('/product/:productId', (req, res) => {
  const db = getDB();
  
  db.all(
    `SELECT r.*, u.first_name, u.last_name, u.email
     FROM reviews r
     JOIN users u ON r.user_id = u.id
     WHERE r.product_id = ?
     ORDER BY r.created_at DESC`,
    [req.params.productId],
    (err, reviews) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      // Anonymize email for privacy
      const sanitizedReviews = reviews.map(review => ({
        ...review,
        email: review.email.split('@')[0] + '@***'
      }));

      res.json(sanitizedReviews);
    }
  );
});

// Create review
router.post('/', [
  body('productId').isInt(),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').optional().trim()
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { productId, rating, comment } = req.body;
  const db = getDB();

  // Check if user already reviewed this product
  db.get(
    'SELECT * FROM reviews WHERE user_id = ? AND product_id = ?',
    [req.user.id, productId],
    (err, existingReview) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (existingReview) {
        return res.status(400).json({ error: 'You have already reviewed this product' });
      }

      // Check if user has purchased this product
      db.get(
        `SELECT COUNT(*) as count FROM order_items oi
         JOIN orders o ON oi.order_id = o.id
         WHERE o.user_id = ? AND oi.product_id = ? AND o.status != 'cancelled'`,
        [req.user.id, productId],
        (err, purchase) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }

          // Allow reviews even without purchase (optional business rule)
          // if (purchase.count === 0) {
          //   return res.status(403).json({ error: 'You must purchase this product before reviewing' });
          // }

          // Create review
          db.run(
            'INSERT INTO reviews (user_id, product_id, rating, comment) VALUES (?, ?, ?, ?)',
            [req.user.id, productId, rating, comment || null],
            function(err) {
              if (err) {
                return res.status(500).json({ error: 'Failed to create review' });
              }

              res.status(201).json({
                message: 'Review created successfully',
                reviewId: this.lastID
              });
            }
          );
        }
      );
    }
  );
});

module.exports = router;

