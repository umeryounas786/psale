# Product Images Information

## Current Implementation

The application currently uses **real product images** from Unsplash, a free stock photo service that provides high-quality, professional product photography.

## Image Sources

All product images are loaded directly from Unsplash CDN:
- **License**: Free to use for commercial and personal projects (Unsplash License)
- **Quality**: High-resolution professional photography
- **CDN**: Fast global content delivery network

### Product Image URLs:

1. **Laptop**: Professional laptop photography
2. **Wireless Mouse**: Modern computer mouse product shot
3. **Mechanical Keyboard**: RGB gaming keyboard image
4. **Office Chair**: Ergonomic office furniture photography
5. **Desk Lamp**: Modern desk lighting product image
6. **Coffee Maker**: Professional kitchen appliance photography
7. **Headphones**: Premium audio equipment product shot
8. **Smart Watch**: Modern wearable technology photography

## Using Local Images Instead

If you prefer to use local images stored in this folder, you can:

1. **Download product images** from:
   - Unsplash (https://unsplash.com) - Free high-quality stock photos
   - Pexels (https://pexels.com) - Free stock photos
   - Pixabay (https://pixabay.com) - Free images

2. **Save images** to this folder (`server/images/`) with these names:
   - `laptop.jpg`
   - `mouse.jpg`
   - `keyboard.jpg`
   - `chair.jpg`
   - `lamp.jpg`
   - `coffee-maker.jpg`
   - `headphones.jpg`
   - `smartwatch.jpg`

3. **Update the database** in `server/config/database.js` to use local paths:
   ```javascript
   ['Laptop Pro 15"', '...', 1299.99, 'Electronics', '/images/laptop.jpg', 50],
   ```

4. **Recommended image specifications**:
   - Format: JPG or PNG
   - Size: 800x600 pixels (or similar aspect ratio)
   - File size: Under 500KB for optimal performance
   - Quality: High resolution for product display

## Image API

Images are served at: `http://localhost:5000/images/[filename]`

The server automatically serves static files from this directory.

## Notes

- Current implementation uses external URLs for convenience and to ensure real, professional product images
- Images load directly from Unsplash CDN, so internet connection is required
- For offline use, download and store images locally as described above

