const orderService = require("../services/order.service");

exports.placeOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fullName, phone, address, paymentMethod, discountCode } = req.body;

    const order = await orderService.placeOrder(userId, {
      fullName,
      phone,
      address,
      paymentMethod,
      discountCode,
    });

    res.status(201).json({
      success: true,
      message: "Đặt đơn hàng thành công!",
      data: order,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await orderService.getOrders(userId);

    res.json({
      success: true,
      data: orders,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getOrderDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const orderId = req.params.id;

    const order = await orderService.getOrderDetails(userId, orderId, userRole);

    res.json({
      success: true,
      data: order,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const orderId = req.params.id;

    const result = await orderService.cancelOrder(userId, orderId);

    res.json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

exports.validateDiscount = async (req, res) => {
  try {
    const { code, totalAmount } = req.body;
    const result = orderService.validateDiscountCode(code, totalAmount || 0);

    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

