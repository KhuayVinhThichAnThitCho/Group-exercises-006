const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Order = sequelize.define(
  "Order",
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
    fullName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    paymentMethod: {
      type: DataTypes.ENUM("COD", "E-WALLET"),
      defaultValue: "COD",
    },
    paymentStatus: {
      type: DataTypes.ENUM("PENDING", "PAID", "FAILED"),
      defaultValue: "PENDING",
    },
    totalAmount: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(
        "NEW",
        "CONFIRMED",
        "PREPARING",
        "SHIPPING",
        "DELIVERED",
        "CANCELLED",
        "CANCEL_REQUESTED"
      ),
      defaultValue: "NEW",
    },
    confirmedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    discountCode: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    discountAmount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: "orders",
    timestamps: true,
  }
);

Order.associate = (models) => {
  Order.belongsTo(models.User, { foreignKey: "userId", as: "User" });
  Order.hasMany(models.OrderItem, { foreignKey: "orderId", as: "items" });
};

module.exports = Order;
