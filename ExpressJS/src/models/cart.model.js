const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Cart = sequelize.define(
  "Cart",
  {
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "carts",
    timestamps: true,
  }
);

Cart.associate = (models) => {
  Cart.hasMany(models.CartItem, { foreignKey: "cartId", as: "items" });
};

module.exports = Cart;