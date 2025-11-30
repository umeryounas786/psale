import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../utils/imageHelper';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`/api/products/${id}`);
      setProduct(response.data);
    } catch (error) {
      console.error('Error fetching product:', error);
      setMessage({ type: 'error', text: 'Product not found' });
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`/api/reviews/product/${id}`);
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const addToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await axios.post('/api/cart', { productId: id, quantity });
      setMessage({ type: 'success', text: 'Product added to cart!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to add to cart' });
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await axios.post('/api/reviews', {
        productId: id,
        rating: reviewForm.rating,
        comment: reviewForm.comment
      });
      setMessage({ type: 'success', text: 'Review submitted successfully!' });
      setReviewForm({ rating: 5, comment: '' });
      fetchReviews();
      fetchProduct();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to submit review' });
    }
  };

  if (loading) {
    return <main><div className="loading">Loading product...</div></main>;
  }

  if (!product) {
    return <main><div className="error">Product not found</div></main>;
  }

  return (
    <main>
      <div className="container">
        {message && (
          <div className={message.type === 'success' ? 'success' : 'error'}>
            {message.text}
          </div>
        )}

        <div className="product-detail">
          <div className="product-detail-image">
            <img
              src={getImageUrl(product.image_url)}
              alt={product.name}
            />
          </div>

          <div className="product-detail-info">
            <h1>{product.name}</h1>
            <p className="product-detail-price">${product.price.toFixed(2)}</p>
            
            {product.rating && (
              <div className="product-detail-rating">
                ⭐ {product.rating.average} ({product.rating.count} reviews)
              </div>
            )}

            <p className="product-detail-description">{product.description}</p>
            <p className="product-detail-category">Category: {product.category}</p>
            <p className="product-detail-stock">
              Stock: {product.stock_quantity} available
            </p>

            {product.stock_quantity > 0 ? (
              <div className="product-detail-actions">
                <input
                  type="number"
                  min="1"
                  max={product.stock_quantity}
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value))}
                  className="input"
                  style={{ width: '100px', marginRight: '10px' }}
                />
                <button onClick={addToCart} className="btn btn-primary">
                  Add to Cart
                </button>
              </div>
            ) : (
              <button disabled className="btn btn-secondary">
                Out of Stock
              </button>
            )}
          </div>
        </div>

        <div className="reviews-section">
          <h2>Reviews</h2>

          {isAuthenticated && (
            <form onSubmit={submitReview} className="review-form">
              <h3>Write a Review</h3>
              <div>
                <label>Rating: </label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: parseInt(e.target.value) })}
                  className="input"
                  style={{ width: '100px', display: 'inline-block', marginLeft: '10px' }}
                >
                  {[1, 2, 3, 4, 5].map(r => (
                    <option key={r} value={r}>{r} ⭐</option>
                  ))}
                </select>
              </div>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Write your review..."
                className="input"
                rows="4"
              />
              <button type="submit" className="btn btn-primary">
                Submit Review
              </button>
            </form>
          )}

          {reviews.length === 0 ? (
            <p>No reviews yet. Be the first to review!</p>
          ) : (
            <div className="reviews-list">
              {reviews.map(review => (
                <div key={review.id} className="review-card">
                  <div className="review-header">
                    <strong>{review.first_name} {review.last_name}</strong>
                    <span className="review-rating">⭐ {review.rating}/5</span>
                  </div>
                  <p className="review-date">
                    {new Date(review.created_at).toLocaleDateString()}
                  </p>
                  {review.comment && <p className="review-comment">{review.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default ProductDetail;

