module.exports = (sequelize, DataTypes) => {
  const CartItem = sequelize.define("CartItem", {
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
  });

  CartItem.associate = (models) => {
    CartItem.belongsTo(models.Book, { foreignKey: "bookId" });
  };

  return CartItem;
};