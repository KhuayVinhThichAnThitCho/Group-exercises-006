const cartService = require("../services/cart.service");

exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await cartService.getCart(userId);
    res.json({
      success: true,
      data: cart,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { bookId, quantity } = req.body;
    const userId = req.user.id;

    const result = await cartService.addToCart(
      userId,
      bookId,
      parseInt(quantity) || 1
    );

    res.json({
      success: true,
      message: "Đã thêm sản phẩm vào giỏ hàng thành công",
      data: result,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.updateQuantity = async (req, res) => {
  try {
    const { bookId, quantity } = req.body;
    const userId = req.user.id;

    const result = await cartService.updateQuantity(
      userId,
      bookId,
      parseInt(quantity)
    );

    res.json({
      success: true,
      message: "Đã cập nhật số lượng thành công",
      data: result,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const { bookId } = req.params;
    const userId = req.user.id;

    await cartService.removeFromCart(userId, bookId);

    res.json({
      success: true,
      message: "Đã xóa sản phẩm khỏi giỏ hàng",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const userId = req.user.id;

    await cartService.clearCart(userId);

    res.json({
      success: true,
      message: "Đã xóa sạch giỏ hàng",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};