const express = require("express");
const router = express.Router();
const shopController = require("../controllers/shop.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");

// Routes that require authentication
router.use(authMiddleware);

// Order / Checkout
router.post("/checkout", shopController.checkout);

// Reviews
router.post("/reviews", shopController.addReview);
// Get reviews does not require auth strictly, but we can put it outside or keep it here.
// Actually, let's put it outside authenticate if we want public access, 
// but for simplicity, we can just define a public route for getting reviews.

// Favorites
router.post("/favorites", shopController.toggleFavorite);
router.get("/favorites", shopController.getFavorites);

// Viewed Products
router.post("/products/:id/view", shopController.recordView);
router.get("/products/recently-viewed", shopController.getRecentlyViewed);

// Coupons
router.get("/coupons", shopController.getUserCoupons);

module.exports = router;
