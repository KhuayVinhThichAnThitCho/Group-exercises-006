const { Order, OrderItem, Book, User } = require("../models");
const sequelize = require("../config/db");

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: User,
          as: "User",
          attributes: ["id", "name", "email", "phone"],
        },
      ],
    });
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

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = [
      "NEW",
      "CONFIRMED",
      "PREPARING",
      "SHIPPING",
      "DELIVERED",
      "CANCELLED",
      "CANCEL_REQUESTED",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Trạng thái đơn hàng không hợp lệ",
      });
    }

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đơn hàng",
      });
    }

    const oldStatus = order.status;

    // Nếu chuyển sang trạng thái HỦY, cần hoàn trả lại số lượng tồn kho sách
    if (status === "CANCELLED" && oldStatus !== "CANCELLED") {
      const t = await sequelize.transaction();
      try {
        order.status = status;
        if (order.paymentMethod === "E-WALLET") {
          order.paymentStatus = "FAILED";
        }
        await order.save({ transaction: t });

        // Hoàn trả lại tồn kho sách
        const items = await OrderItem.findAll({
          where: { orderId: order.id },
          transaction: t,
        });

        for (const item of items) {
          const book = await Book.findByPk(item.bookId, { transaction: t });
          if (book) {
            book.stock += item.quantity;
            book.sold = Math.max(0, book.sold - item.quantity);
            await book.save({ transaction: t });
          }
        }

        await t.commit();
      } catch (err) {
        await t.rollback();
        throw err;
      }
    } else {
      order.status = status;
      
      if (status === "CONFIRMED" && oldStatus !== "CONFIRMED") {
        order.confirmedAt = new Date();
      }
      
      if (status === "DELIVERED") {
        order.paymentStatus = "PAID";
      }

      await order.save();
    }

    res.json({
      success: true,
      message: `Đã cập nhật trạng thái đơn hàng thành ${status} thành công`,
      data: order,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
