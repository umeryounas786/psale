# Product Images

This folder is for storing local product images for the GlobalShop e-commerce platform.

## Current Setup

The application currently uses **real product images** from Unsplash (professional stock photography) loaded via CDN. This ensures high-quality, real product images without needing to store files locally.

## Using Local Images

If you want to store images locally in this folder:

### Step 1: Download Real Product Images

Download high-quality product images from free stock photo services:
- **Unsplash**: https://unsplash.com/s/photos/[product-name]
- **Pexels**: https://www.pexels.com/search/[product-name]/
- **Pixabay**: https://pixabay.com/images/search/[product-name]/

### Step 2: Save Images Here

Save the images with these exact filenames:
1. `laptop.jpg` - Laptop Pro 15" product image
2. `mouse.jpg` - Wireless Mouse product image
3. `keyboard.jpg` - Mechanical Keyboard product image
4. `chair.jpg` - Office Chair product image
5. `lamp.jpg` - Desk Lamp product image
6. `coffee-maker.jpg` - Coffee Maker product image
7. `headphones.jpg` - Headphones product image
8. `smartwatch.jpg` - Smart Watch product image

### Step 3: Update Database

Edit `server/config/database.js` and change the image URLs from:
```javascript
'https://images.unsplash.com/photo-...'
```

To local paths:
```javascript
'/images/laptop.jpg'
```

### Image Specifications

- **Recommended size**: 800x600 pixels or 1024x768 pixels
- **Format**: JPG, PNG, or WebP
- **File size**: Under 500KB per image for optimal performance
- **Aspect ratio**: 4:3 or 16:9

## Image Access

Images are served statically at: `http://localhost:5000/images/[filename]`

For example:
- `http://localhost:5000/images/laptop.jpg`
- `http://localhost:5000/images/mouse.jpg`

## Adding New Product Images

When adding new products through the admin panel, you can:
1. Upload images to this folder
2. Reference them as `/images/[filename]` in the product image URL field
3. Or use external URLs from Unsplash/Pexels

## Default Behavior

The current implementation uses real product images from Unsplash CDN. If you prefer local storage, follow the steps above.

