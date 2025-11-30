# Quick Start Guide - GlobalShop E-commerce Platform

## 🚀 Quick Start (Windows)

1. **Install Dependencies:**
   ```bash
   npm install
   cd client
   npm install
   cd ..
   ```

2. **Run the Application:**
   ```bash
   npm run dev
   ```

   Or simply double-click `start.bat` if you prefer!

3. **Access the Application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🔐 Default Login Credentials

**Admin Account:**
- Email: `admin@globalshop.com`
- Password: `admin123`

You can also create a new customer account by clicking "Register".

## ✨ What's Included

### ✅ Functional Requirements Implemented:
- ✅ User registration, authentication, and profile management
- ✅ Product catalog browsing, search, and filtering
- ✅ Shopping cart management
- ✅ Checkout process with payment gateway integration options
- ✅ Order management and tracking
- ✅ Inventory management (Admin)
- ✅ Admin dashboard for business analytics
- ✅ Review and rating system

### 🎨 Features:
1. **Browse Products** - View all products with filtering by category, price, and search
2. **User Registration/Login** - Secure JWT-based authentication
3. **Shopping Cart** - Add/remove items, update quantities
4. **Checkout** - Complete orders with shipping and payment info
5. **Order History** - Track all your orders and their status
6. **Product Reviews** - Rate and review products (1-5 stars)
7. **Admin Dashboard** - View analytics, manage products, update orders

## 📁 Project Structure

```
globalshop-ecommerce/
├── server/              # Backend API (Node.js/Express)
├── client/              # Frontend (React)
├── data/                # SQLite database (auto-created)
├── package.json         # Backend dependencies
└── README.md           # Full documentation
```

## 🛠️ Troubleshooting

**Port already in use?**
- Backend uses port 5000, frontend uses 3000
- Change ports in `.env` (backend) and `client/package.json` (frontend proxy)

**Database issues?**
- The database file will be auto-created in `data/globalshop.db`
- Delete the `data/` folder to reset the database

**Dependencies not installing?**
- Make sure you have Node.js 14+ installed
- Try deleting `node_modules` and running `npm install` again

## 🎯 Next Steps

1. Open http://localhost:3000 in your browser
2. Browse products and create an account
3. Add items to cart and checkout
4. Login as admin to see the dashboard
5. Explore all the features!

## 📝 API Documentation

See `README.md` for complete API endpoint documentation.

Enjoy exploring the GlobalShop platform! 🛒

