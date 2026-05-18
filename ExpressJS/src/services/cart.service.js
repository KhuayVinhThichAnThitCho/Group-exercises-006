const { Cart, CartItem, Book } = require("../models");

exports.addToCart = async (userId, bookId, quantity) => {
  let cart = await Cart.findOne({ where: { userId } });

  if (!cart) {
    cart = await Cart.create({ userId });
  }

  const book = await Book.findByPk(bookId);
  if (!book) throw new Error("Book not found");

  let item = await CartItem.findOne({
    where: { cartId: cart.id, bookId },
  });

  if (item) {
    item.quantity += quantity;
    await item.save();
  } else {
    item = await CartItem.create({
      cartId: cart.id,
      bookId,
      quantity,
    });
  }

  return item;
};