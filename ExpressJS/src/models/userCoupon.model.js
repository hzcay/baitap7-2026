const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const UserCoupon = sequelize.define(
  "UserCoupon",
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
    couponId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    isUsed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: "user_coupons",
    timestamps: true,
  }
);

module.exports = UserCoupon;
