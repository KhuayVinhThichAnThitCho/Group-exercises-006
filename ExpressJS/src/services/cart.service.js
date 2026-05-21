const { Cart, CartItem, Book } = require("../models");

exports.getCart = async (userId) => {
  let cart = await Cart.findOne({
    where: { userId },
    include: [
      {
        model: CartItem,
        as: "items",
        include: [
          {
            model: Book,
            as: "Book",
          },
        ],
      },
    ],
  });

  if (!cart) {
    cart = await Cart.create({ userId });
    cart = await Cart.findOne({
      where: { userId },
      include: [
        {
          model: CartItem,
          as: "items",
          include: [{ model: Book, as: "Book" }],
        },
      ],
    });
  }

  return cart;
};

exports.addToCart = async (userId, bookId, quantity) => {
  let cart = await Cart.findOne({ where: { userId } });
  if (!cart) {
    cart = await Cart.create({ userId });
  }

  const book = await Book.findByPk(bookId);
  if (!book) throw new Error("Sản phẩm không tồn tại");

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

exports.updateQuantity = async (userId, bookId, quantity) => {
  const cart = await Cart.findOne({ where: { userId } });
  if (!cart) throw new Error("Giỏ hàng không tồn tại");

  const item = await CartItem.findOne({
    where: { cartId: cart.id, bookId },
  });

  if (!item) throw new Error("Sản phẩm không có trong giỏ hàng");

  if (quantity <= 0) {
    await item.destroy();
    return null;
  }

  item.quantity = quantity;
  await item.save();
  return item;
};

exports.removeFromCart = async (userId, bookId) => {
  const cart = await Cart.findOne({ where: { userId } });
  if (!cart) throw new Error("Giỏ hàng không tồn tại");

  const item = await CartItem.findOne({
    where: { cartId: cart.id, bookId },
  });

  if (!item) throw new Error("Sản phẩm không có trong giỏ hàng");

  await item.destroy();
  return true;
};

exports.clearCart = async (userId) => {
  const cart = await Cart.findOne({ where: { userId } });
  if (!cart) return true;

  await CartItem.destroy({ where: { cartId: cart.id } });
  return true;
};