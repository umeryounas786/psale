import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../utils/imageHelper';
import './Orders.css';

const Orders = () => {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
    if (location.state?.message) {
      alert(location.state.message);
    }
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderDetails = async (orderId) => {
    try {
      const response = await axios.get(`/api/orders/${orderId}`);
      setSelectedOrder(response.data);
    } catch (error) {
      console.error('Error fetching order details:', error);
    }
  };

  if (loading) {
    return <main><div className="loading">Loading orders...</div></main>;
  }

  return (
    <main>
      <div className="container">
        <h1>My Orders</h1>

        {orders.length === 0 ? (
          <div className="orders-empty">
            <p>You have no orders yet.</p>
            <Link to="/products" className="btn btn-primary">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div>
                    <h3>Order #{order.id}</h3>
                    <p className="order-date">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="order-status">
                    <span className={`status-badge status-${order.status}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
                <div className="order-info">
                  <p><strong>Total:</strong> ${order.total_amount.toFixed(2)}</p>
                  <p><strong>Items:</strong> {order.item_count}</p>
                  <p><strong>Payment:</strong> {order.payment_method} - {order.payment_status}</p>
                </div>
                <button
                  onClick={() => fetchOrderDetails(order.id)}
                  className="btn btn-secondary"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedOrder && (
          <div className="order-modal">
            <div className="order-modal-content">
              <h2>Order #{selectedOrder.id} Details</h2>
              <button
                onClick={() => setSelectedOrder(null)}
                className="order-modal-close"
              >
                ×
              </button>
              <div className="order-details">
                <p><strong>Status:</strong> {selectedOrder.status}</p>
                <p><strong>Total:</strong> ${selectedOrder.total_amount.toFixed(2)}</p>
                <p><strong>Shipping Address:</strong> {selectedOrder.shipping_address}</p>
                <h3>Items:</h3>
                <div className="order-items">
                  {selectedOrder.items?.map(item => (
                    <div key={item.id} className="order-item">
                      <img
                        src={getImageUrl(item.image_url)}
                        alt={item.name}
                      />
                      <div>
                        <h4>{item.name}</h4>
                        <p>Quantity: {item.quantity}</p>
                        <p>Price: ${item.price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default Orders;

