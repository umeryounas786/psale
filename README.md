# GlobalShop E-commerce Platform

A full-stack e-commerce platform demonstrating software architecture principles with React frontend and Node.js/Express backend.

## Features

✅ User registration, authentication, and profile management
✅ Product catalog browsing, search, and filtering
✅ Shopping cart management
✅ Checkout process with multiple payment gateway integration
✅ Order management and tracking
✅ Inventory management
✅ Admin dashboard for business analytics
✅ Review and rating system

## Tech Stack

### Backend
- Node.js & Express.js
- SQLite Database
- JWT Authentication
- RESTful API

### Frontend
- React 18
- React Router
- Axios for API calls
- Responsive CSS design

## Installation

1. Install backend dependencies:
```bash
npm install
```

2. Install frontend dependencies:
```bash
cd client
npm install
cd ..
```

Or install all at once:
```bash
npm run install-all
```

## Running the Application

### Development Mode (Both Frontend & Backend)

Run both server and client concurrently:
```bash
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend React app on http://localhost:3000

### Run Separately

Backend only:
```bash
npm run server
```

Frontend only:
```bash
npm run client
```

## Default Admin Credentials

- Email: admin@globalshop.com
- Password: admin123

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user (requires auth)

### Products
- GET `/api/products` - Get all products (with filters)
- GET `/api/products/:id` - Get single product
- GET `/api/products/categories/list` - Get all categories

### Cart (requires authentication)
- GET `/api/cart` - Get user's cart
- POST `/api/cart` - Add item to cart
- PUT `/api/cart/:id` - Update cart item quantity
- DELETE `/api/cart/:id` - Remove item from cart
- DELETE `/api/cart` - Clear cart

### Orders (requires authentication)
- POST `/api/orders` - Create new order
- GET `/api/orders` - Get user's orders
- GET `/api/orders/:id` - Get order details
- PATCH `/api/orders/:id/status` - Update order status

### Reviews (requires authentication)
- GET `/api/reviews/product/:productId` - Get product reviews
- POST `/api/reviews` - Create review

### Admin (requires admin role)
- GET `/api/admin/dashboard` - Get analytics
- GET `/api/admin/orders` - Get all orders
- PATCH `/api/admin/orders/:id/status` - Update order status
- POST `/api/admin/products` - Create product
- PUT `/api/admin/products/:id` - Update product
- DELETE `/api/admin/products/:id` - Delete product

## Project Structure

```
globalshop-ecommerce/
├── server/
│   ├── config/
│   │   └── database.js       # Database configuration
│   ├── images/               # Product images (SVG format)
│   │   ├── laptop.svg
│   │   ├── mouse.svg
│   │   ├── keyboard.svg
│   │   ├── chair.svg
│   │   ├── lamp.svg
│   │   ├── coffee-maker.svg
│   │   ├── headphones.svg
│   │   └── smartwatch.svg
│   ├── middleware/
│   │   └── auth.js           # Authentication middleware
│   ├── routes/
│   │   ├── auth.js           # Authentication routes
│   │   ├── products.js       # Product routes
│   │   ├── cart.js           # Cart routes
│   │   ├── orders.js         # Order routes
│   │   ├── reviews.js        # Review routes
│   │   └── admin.js          # Admin routes
│   └── index.js              # Server entry point
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── context/          # React context (Auth)
│   │   ├── pages/            # Page components
│   │   ├── utils/            # Utility functions
│   │   └── App.js            # Main App component
│   └── package.json
├── data/                     # SQLite database storage
├── package.json
└── README.md
```

## Images

The application uses **real product images** from Unsplash (professional stock photography). These are high-quality, actual product photographs loaded via CDN.

### Image Sources:
- All product images are real photographs from Unsplash
- Images load directly from Unsplash CDN (fast and reliable)
- Free to use for commercial and personal projects

### Using Local Images:

If you prefer to store images locally:
1. Download product images from Unsplash, Pexels, or Pixabay
2. Save them to `server/images/` folder
3. Update the database in `server/config/database.js` to use local paths like `/images/laptop.jpg`
4. Images are served statically at `http://localhost:5000/images/[filename]`

See `server/images/README.md` for detailed instructions.

## Database

The application uses SQLite for simplicity. The database is automatically created and initialized on first run with:
- Sample products
- Default admin user

Database file location: `data/globalshop.db`

## Environment Variables

Create a `.env` file in the root directory:

```
PORT=5000
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
```

## Features Demo

1. **Browse Products**: Visit `/products` to see all products with filtering options
2. **User Registration**: Create an account or use admin credentials
3. **Shopping Cart**: Add products to cart and manage quantities
4. **Checkout**: Complete orders with shipping and payment info
5. **Order Tracking**: View order history and status
6. **Reviews**: Add ratings and reviews for products
7. **Admin Dashboard**: Access analytics, manage products, and update orders

## Architecture Highlights

- **Layered Architecture**: Clear separation between routes, middleware, and data access
- **RESTful API**: Standard REST endpoints for all resources
- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access**: Admin and customer roles
- **Responsive Design**: Mobile-friendly UI
- **Error Handling**: Comprehensive error handling throughout

## Future Enhancements

- Payment gateway integration (Stripe, PayPal)
- Shipping carrier API integration
- Email notifications (SendGrid/Amazon SES)
- CDN for static assets
- Redis caching layer
- Microservices architecture migration
- Real-time notifications
- Advanced analytics

## License

ISC

