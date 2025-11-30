const express = require('express');
const router = express.Router();
const { getDB } = require('../config/database');

// Get all products with optional filters
router.get('/', (req, res) => {
  const { category, search, minPrice, maxPrice, sortBy = 'created_at', order = 'DESC' } = req.query;
  const db = getDB();
  
  let query = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  if (search) {
    query += ' AND (name LIKE ? OR description LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm);
  }

  if (minPrice) {
    query += ' AND price >= ?';
    params.push(minPrice);
  }

  if (maxPrice) {
    query += ' AND price <= ?';
    params.push(maxPrice);
  }

  query += ` ORDER BY ${sortBy} ${order}`;

  db.all(query, params, (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    // Get average ratings for each product
    const productIds = products.map(p => p.id);
    if (productIds.length === 0) {
      return res.json([]);
    }

    const placeholders = productIds.map(() => '?').join(',');
    db.all(
      `SELECT product_id, AVG(rating) as avg_rating, COUNT(*) as review_count 
       FROM reviews 
       WHERE product_id IN (${placeholders}) 
       GROUP BY product_id`,
      productIds,
      (err, ratings) => {
        if (err) {
          return res.json(products);
        }

        const ratingMap = {};
        ratings.forEach(r => {
          ratingMap[r.product_id] = {
            average: parseFloat(r.avg_rating).toFixed(1),
            count: r.review_count
          };
        });

        const productsWithRatings = products.map(product => ({
          ...product,
          rating: ratingMap[product.id] || { average: '0.0', count: 0 }
        }));

        res.json(productsWithRatings);
      }
    );
  });
});

// Get single product
router.get('/:id', (req, res) => {
  const db = getDB();
  
  db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (err, product) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Get rating
    db.get(
      'SELECT AVG(rating) as avg_rating, COUNT(*) as review_count FROM reviews WHERE product_id = ?',
      [req.params.id],
      (err, rating) => {
        if (!err && rating) {
          product.rating = {
            average: parseFloat(rating.avg_rating || 0).toFixed(1),
            count: rating.review_count || 0
          };
        }
        res.json(product);
      }
    );
  });
});

// Get categories
router.get('/categories/list', (req, res) => {
  const db = getDB();
  
  db.all('SELECT DISTINCT category FROM products WHERE category IS NOT NULL', [], (err, categories) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json(categories.map(c => c.category));
  });
});

module.exports = router;

