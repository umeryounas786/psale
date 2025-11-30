import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Checkout.css';

const Checkout = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    shippingAddress: '',
    paymentMethod: 'card'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('/api/orders', formData);
      navigate('/orders', { state: { message: 'Order placed successfully!' } });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <div className="container">
        <h1>Checkout</h1>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit} className="checkout-form">
          <div className="checkout-section">
            <h2>Shipping Information</h2>
            <label>
              Shipping Address:
              <textarea
                value={formData.shippingAddress}
                onChange={(e) => setFormData({ ...formData, shippingAddress: e.target.value })}
                required
                className="input"
                rows="4"
                placeholder="Enter your full shipping address"
              />
            </label>
          </div>

          <div className="checkout-section">
            <h2>Payment Method</h2>
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="card"
                checked={formData.paymentMethod === 'card'}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              />
              Credit/Debit Card
            </label>
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="paypal"
                checked={formData.paymentMethod === 'paypal'}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              />
              PayPal
            </label>
            <label>
              <input
                type="radio"
                name="paymentMethod"
                value="stripe"
                checked={formData.paymentMethod === 'stripe'}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              />
              Stripe
            </label>
          </div>

          <div className="checkout-actions">
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="btn btn-secondary"
            >
              Back to Cart
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-large"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default Checkout;

