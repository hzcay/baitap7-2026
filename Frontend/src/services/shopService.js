import axios from "../api/axios";

export const checkout = async (data) => {
  const response = await axios.post("/shop/checkout", data);
  return response.data;
};

export const addReview = async (data) => {
  const response = await axios.post("/shop/reviews", data);
  return response.data;
};

export const toggleFavorite = async (productId) => {
  const response = await axios.post("/shop/favorites", { productId });
  return response.data;
};

export const getFavorites = async () => {
  const response = await axios.get("/shop/favorites");
  return response.data;
};

export const recordView = async (productId) => {
  const response = await axios.post(`/shop/products/${productId}/view`);
  return response.data;
};

export const getRecentlyViewed = async () => {
  const response = await axios.get("/shop/products/recently-viewed");
  return response.data;
};

export const getUserCoupons = async () => {
  const response = await axios.get("/shop/coupons");
  return response.data;
};

// Assuming these routes are implemented
export const getSimilarProducts = async (productId) => {
  const response = await axios.get(`/products/${productId}/similar`);
  return response.data;
};

export const getProductReviews = async (productId) => {
  // Let's implement getting reviews for a product
  const response = await axios.get(`/products/${productId}/reviews`);
  return response.data;
};
