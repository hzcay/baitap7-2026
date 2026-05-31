const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const ViewedProduct = sequelize.define(
  "ViewedProduct",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    productId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    viewedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "viewed_products",
    timestamps: false, // We use viewedAt manually
  }
);

module.exports = ViewedProduct;
