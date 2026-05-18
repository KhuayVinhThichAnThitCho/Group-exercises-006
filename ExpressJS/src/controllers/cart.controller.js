const cartService = require("../services/cart.service");

exports.addToCart = async (req, res) => {
  try {
    const { bookId, quantity } = req.body;
    const userId = req.user?.id || 1; // demo tạm

    const result = await cartService.addToCart(
      userId,
      bookId,
      quantity || 1
    );

    res.json({
      success: true,
      message: "Added to cart",
      data: result,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};