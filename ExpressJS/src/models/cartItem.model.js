const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const CartItem = sequelize.define(
  "CartItem",
  {
    cartId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    bookId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
  },
  {
    tableName: "cart_items",
    timestamps: true,
  }
);

CartItem.associate = (models) => {
  CartItem.belongsTo(models.Book, { foreignKey: "bookId", as: "Book" });
  CartItem.belongsTo(models.Cart, { foreignKey: "cartId" });
};

module.exports = CartItem;