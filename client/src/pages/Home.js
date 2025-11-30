import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  return (
    <main>
      <section className="hero" style={{
        backgroundImage: 'linear-gradient(135deg, rgba(102, 126, 234, 0.9) 0%, rgba(118, 75, 162, 0.9) 100%), url(https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1920&h=1080&fit=crop&q=80)',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}>
        <div className="container">
          <h1>Welcome to GlobalShop</h1>
          <p className="hero-subtitle">Your One-Stop E-commerce Platform</p>
          <Link to="/products" className="btn btn-primary btn-large">
            Shop Now
          </Link>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2>Why Choose GlobalShop?</h2>
          <div className="grid">
            <div className="feature-card">
              <div className="feature-icon">🚚</div>
              <h3>Fast Delivery</h3>
              <p>Quick and reliable shipping to your doorstep</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Secure Payments</h3>
              <p>Your transactions are safe and encrypted</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⭐</div>
              <h3>Quality Products</h3>
              <p>Curated selection of high-quality items</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>Customer Reviews</h3>
              <p>Read authentic reviews from verified buyers</p>
            </div>
          </div>
        </div>
      </section>

      <section className="categories">
        <div className="container">
          <h2>Shop by Category</h2>
          <div className="grid">
            <Link to="/products?category=Electronics" className="category-card">
              <div className="category-image" style={{
                backgroundImage: 'url(https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&h=400&fit=crop&q=80)'
              }}></div>
              <h3>Electronics</h3>
              <p>Laptops, Phones, Accessories</p>
            </Link>
            <Link to="/products?category=Furniture" className="category-card">
              <div className="category-image" style={{
                backgroundImage: 'url(https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=600&h=400&fit=crop&q=80)'
              }}></div>
              <h3>Furniture</h3>
              <p>Chairs, Desks, Lighting</p>
            </Link>
            <Link to="/products?category=Appliances" className="category-card">
              <div className="category-image" style={{
                backgroundImage: 'url(https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=600&h=400&fit=crop&q=80)'
              }}></div>
              <h3>Appliances</h3>
              <p>Home & Kitchen Essentials</p>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;

