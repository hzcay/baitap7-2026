const { User, Product, Order, OrderItem, Review, Favorite, ViewedProduct, Coupon, UserCoupon } = require("../models");
const { Op } = require("sequelize");

const checkout = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity, usePoints, couponCode } = req.body;

    const product = await Product.findByPk(productId);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    let discount = 0;
    let pointsUsed = 0;

    // Handle coupon
    if (couponCode) {
      const coupon = await Coupon.findOne({ where: { code: couponCode, isActive: true } });
      if (coupon && (!coupon.expiryDate || coupon.expiryDate > new Date())) {
        if (coupon.discountType === "PERCENT") {
          discount += (product.price * quantity * coupon.discountValue) / 100;
        } else {
          discount += coupon.discountValue;
        }
      }
    }

    // Handle points
    const user = await User.findByPk(userId);
    if (usePoints && user.loyaltyPoints > 0) {
      // 1 point = $1 discount (just for mock purposes)
      const maxPoints = Math.min(user.loyaltyPoints, (product.price * quantity) - discount);
      if (maxPoints > 0) {
        pointsUsed = maxPoints;
        discount += pointsUsed;
        await user.decrement("loyaltyPoints", { by: pointsUsed });
      }
    }

    const totalAmount = Math.max((product.price * quantity) - discount, 0);

    const order = await Order.create({
      userId,
      totalAmount,
      pointsUsed,
      discountApplied: discount,
      status: "completed", // Mock as completed immediately
    });

    await OrderItem.create({
      orderId: order.id,
      productId: product.id,
      quantity,
      price: product.price,
    });

    // Update product sold count
    await product.increment("sold", { by: quantity });

    res.status(201).json({ success: true, message: "Checkout successful", order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const addReview = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, rating, comment } = req.body;

    // Check if user has purchased the product
    const orderItem = await OrderItem.findOne({
      where: { productId },
      include: [{
        model: Order,
        where: { userId, status: "completed" }
      }]
    });

    if (!orderItem) {
      return res.status(403).json({ success: false, message: "You must purchase this product to review it." });
    }

    const existingReview = await Review.findOne({ where: { userId, productId } });
    if (existingReview) {
      return res.status(400).json({ success: false, message: "You have already reviewed this product." });
    }

    const review = await Review.create({
      userId,
      productId,
      orderId: orderItem.orderId,
      rating,
      comment
    });

    // Award loyalty points
    const user = await User.findByPk(userId);
    await user.increment("loyaltyPoints", { by: 50 });

    res.status(201).json({ success: true, message: "Review added, 50 points awarded!", review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const reviews = await Review.findAll({
      where: { productId },
      include: [{ model: User, attributes: ["name", "avatar"] }],
      order: [["createdAt", "DESC"]]
    });
    res.status(200).json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const toggleFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.body;

    const favorite = await Favorite.findOne({ where: { userId, productId } });
    if (favorite) {
      await favorite.destroy();
      res.status(200).json({ success: true, message: "Removed from favorites", isFavorite: false });
    } else {
      await Favorite.create({ userId, productId });
      res.status(201).json({ success: true, message: "Added to favorites", isFavorite: true });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getFavorites = async (req, res) => {
  try {
    const userId = req.user.id;
    const favorites = await Favorite.findAll({
      where: { userId },
      include: [{ model: Product }]
    });
    res.status(200).json({ success: true, favorites });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const recordView = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id: productId } = req.params;

    // Update views on Product
    await Product.increment("views", { by: 1, where: { id: productId } });

    // Record for user
    const [view, created] = await ViewedProduct.findOrCreate({
      where: { userId, productId },
      defaults: { viewedAt: new Date() }
    });

    if (!created) {
      view.viewedAt = new Date();
      await view.save();
    }

    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getRecentlyViewed = async (req, res) => {
  try {
    const userId = req.user.id;
    const views = await ViewedProduct.findAll({
      where: { userId },
      include: [{ model: Product }],
      order: [["viewedAt", "DESC"]],
      limit: 10
    });
    res.status(200).json({ success: true, products: views.map(v => v.Product) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getSimilarProducts = async (req, res) => {
  try {
    const { id: productId } = req.params;
    const product = await Product.findByPk(productId);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    const similar = await Product.findAll({
      where: {
        category: product.category,
        id: { [Op.ne]: productId }
      },
      limit: 5
    });

    res.status(200).json({ success: true, products: similar });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getUserCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.findAll({ where: { isActive: true } });
    res.status(200).json({ success: true, coupons });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  checkout,
  addReview,
  getReviews,
  toggleFavorite,
  getFavorites,
  recordView,
  getRecentlyViewed,
  getSimilarProducts,
  getUserCoupons
};
