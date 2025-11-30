import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getImageUrl } from '../utils/imageHelper';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    imageUrl: '',
    stockQuantity: ''
  });

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchAnalytics();
    } else if (activeTab === 'orders') {
      fetchOrders();
    } else if (activeTab === 'products') {
      fetchProducts();
    }
  }, [activeTab]);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('/api/admin/dashboard');
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/admin/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await axios.patch(`/api/admin/orders/${orderId}/status`, { status });
      fetchOrders();
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const addProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/admin/products', newProduct);
      setNewProduct({
        name: '',
        description: '',
        price: '',
        category: '',
        imageUrl: '',
        stockQuantity: ''
      });
      fetchProducts();
    } catch (error) {
      console.error('Error adding product:', error);
    }
  };

  if (loading && activeTab === 'dashboard') {
    return <main><div className="loading">Loading dashboard...</div></main>;
  }

  return (
    <main>
      <div className="container">
        <h1>Admin Dashboard</h1>

        <div className="admin-tabs">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={activeTab === 'dashboard' ? 'active' : ''}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={activeTab === 'orders' ? 'active' : ''}
          >
            Orders
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={activeTab === 'products' ? 'active' : ''}
          >
            Products
          </button>
        </div>

        {activeTab === 'dashboard' && analytics && (
          <div className="dashboard-stats">
            <div className="stat-card">
              <h3>Total Users</h3>
              <p className="stat-number">{analytics.totalUsers}</p>
            </div>
            <div className="stat-card">
              <h3>Total Products</h3>
              <p className="stat-number">{analytics.totalProducts}</p>
            </div>
            <div className="stat-card">
              <h3>Total Orders</h3>
              <p className="stat-number">{analytics.totalOrders}</p>
            </div>
            <div className="stat-card">
              <h3>Total Revenue</h3>
              <p className="stat-number">${parseFloat(analytics.totalRevenue).toFixed(2)}</p>
            </div>

            <div className="dashboard-section">
              <h2>Orders by Status</h2>
              <div className="status-breakdown">
                {analytics.ordersByStatus?.map(status => (
                  <div key={status.status} className="status-item">
                    <span>{status.status}:</span>
                    <strong>{status.count}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="dashboard-section">
              <h2>Recent Orders</h2>
              <div className="recent-orders">
                {analytics.recentOrders?.map(order => (
                  <div key={order.id} className="recent-order-item">
                    <span>Order #{order.id}</span>
                    <span>{order.user?.email || 'N/A'}</span>
                    <span>${order.total_amount?.toFixed(2)}</span>
                    <span className={`status-badge status-${order.status}`}>
                      {order.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="admin-orders">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.email}</td>
                    <td>${order.total_amount?.toFixed(2)}</td>
                    <td>
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="input"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>{new Date(order.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        onClick={() => updateOrderStatus(order.id, order.status)}
                        className="btn btn-secondary"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="admin-products">
            <div className="add-product-form card">
              <h2>Add New Product</h2>
              <form onSubmit={addProduct}>
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Product Name"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    required
                    className="input"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    required
                    step="0.01"
                    className="input"
                  />
                </div>
                <textarea
                  placeholder="Description"
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="input"
                  rows="3"
                />
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Category"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    required
                    className="input"
                  />
                  <input
                    type="text"
                    placeholder="Image URL"
                    value={newProduct.imageUrl}
                    onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                    className="input"
                  />
                  <input
                    type="number"
                    placeholder="Stock Quantity"
                    value={newProduct.stockQuantity}
                    onChange={(e) => setNewProduct({ ...newProduct, stockQuantity: e.target.value })}
                    required
                    className="input"
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  Add Product
                </button>
              </form>
            </div>

            <div className="products-list">
              <h2>All Products</h2>
              <div className="grid">
                {products.map(product => (
                  <div key={product.id} className="product-card">
                    <img
                      src={getImageUrl(product.image_url)}
                      alt={product.name}
                      className="product-image"
                    />
                    <div className="product-info">
                      <h3>{product.name}</h3>
                      <p>${product.price.toFixed(2)}</p>
                      <p>Stock: {product.stock_quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default AdminDashboard;

