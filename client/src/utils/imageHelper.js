/**
 * Get the full image URL
 * Handles both local images and external URLs (like Unsplash)
 * In development, local images are served by the backend via proxy
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) {
    return 'https://via.placeholder.com/400x300?text=No+Image';
  }

  // If it's already a full URL (external image from Unsplash, etc.), return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // For relative paths starting with /images, use proxy in dev
  // In production, you might need: return `${process.env.REACT_APP_API_URL}${imagePath}`;
  if (imagePath.startsWith('/images/')) {
    return imagePath;
  }

  // Fallback: treat as relative path
  return imagePath;
};

