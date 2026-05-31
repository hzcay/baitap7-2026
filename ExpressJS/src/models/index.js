const sequelize = require("../config/db");

const User = require("./user.model");
const Product = require("./product.model");
const Order = require("./order.model");
const OrderItem = require("./orderItem.model");
const Review = require("./review.model");
const Favorite = require("./favorite.model");
const ViewedProduct = require("./viewedProduct.model");
const Coupon = require("./coupon.model");
const UserCoupon = require("./userCoupon.model");

// Define relationships

// User - Order
User.hasMany(Order, { foreignKey: "userId" });
Order.belongsTo(User, { foreignKey: "userId" });

// Order - OrderItem
Order.hasMany(OrderItem, { foreignKey: "orderId" });
OrderItem.belongsTo(Order, { foreignKey: "orderId" });

// Product - OrderItem
Product.hasMany(OrderItem, { foreignKey: "productId" });
OrderItem.belongsTo(Product, { foreignKey: "productId" });

// User - Review
User.hasMany(Review, { foreignKey: "userId" });
Review.belongsTo(User, { foreignKey: "userId" });

// Product - Review
Product.hasMany(Review, { foreignKey: "productId" });
Review.belongsTo(Product, { foreignKey: "productId" });

// Order - Review
Order.hasMany(Review, { foreignKey: "orderId" });
Review.belongsTo(Order, { foreignKey: "orderId" });

// User - Favorite
User.hasMany(Favorite, { foreignKey: "userId" });
Favorite.belongsTo(User, { foreignKey: "userId" });

// Product - Favorite
Product.hasMany(Favorite, { foreignKey: "productId" });
Favorite.belongsTo(Product, { foreignKey: "productId" });

// User - ViewedProduct
User.hasMany(ViewedProduct, { foreignKey: "userId" });
ViewedProduct.belongsTo(User, { foreignKey: "userId" });

// Product - ViewedProduct
Product.hasMany(ViewedProduct, { foreignKey: "productId" });
ViewedProduct.belongsTo(Product, { foreignKey: "productId" });

// User - UserCoupon
User.hasMany(UserCoupon, { foreignKey: "userId" });
UserCoupon.belongsTo(User, { foreignKey: "userId" });

// Coupon - UserCoupon
Coupon.hasMany(UserCoupon, { foreignKey: "couponId" });
UserCoupon.belongsTo(Coupon, { foreignKey: "couponId" });

module.exports = {
  sequelize,
  User,
  Product,
  Order,
  OrderItem,
  Review,
  Favorite,
  ViewedProduct,
  Coupon,
  UserCoupon,
};
