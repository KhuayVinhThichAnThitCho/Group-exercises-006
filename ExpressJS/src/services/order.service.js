const sequelize = require("../config/db");
const { Order, OrderItem, Book, Cart, CartItem } = require("../models");
const cartService = require("./cart.service");

const DISCOUNT_CODES = {
  "GROUP12": { type: "percent", value: 20, description: "Giảm 20% cho toàn bộ đơn hàng" },
  "GIAM10": { type: "percent", value: 10, description: "Giảm 10% cho toàn bộ đơn hàng" },
  "HOANGIA20K": { type: "flat", value: 20000, minAmount: 100000, description: "Giảm 20.000đ cho đơn hàng từ 100.000đ" },
  "FREESHIP": { type: "flat", value: 15000, description: "Giảm 15.000đ phí vận chuyển" }
};

exports.validateDiscountCode = (code, totalAmount) => {
  if (!code) throw new Error("Mã giảm giá không được trống");
  const upperCode = code.toUpperCase().trim();
  const discount = DISCOUNT_CODES[upperCode];
  if (!discount) {
    throw new Error("Mã giảm giá không tồn tại hoặc đã hết hạn");
  }
  
  if (discount.minAmount && totalAmount < discount.minAmount) {
    throw new Error(`Đơn hàng tối thiểu phải từ ${discount.minAmount.toLocaleString("vi-VN")}đ để áp dụng mã này`);
  }

  let discountAmount = 0;
  if (discount.type === "percent") {
    discountAmount = Math.round((totalAmount * discount.value) / 100);
  } else if (discount.type === "flat") {
    discountAmount = discount.value;
  }

  discountAmount = Math.min(discountAmount, totalAmount);

  return {
    code: upperCode,
    discountAmount,
    description: discount.description
  };
};


exports.placeOrder = async (userId, shippingInfo) => {
  const { fullName, phone, address, paymentMethod, discountCode } = shippingInfo;
  
  if (!fullName || !phone || !address) {
    throw new Error("Vui lòng nhập đầy đủ thông tin giao hàng (họ tên, số điện thoại, địa chỉ)");
  }

  const cart = await cartService.getCart(userId);
  if (!cart || !cart.items || cart.items.length === 0) {
    throw new Error("Giỏ hàng của bạn đang trống");
  }

  // Bắt đầu giao dịch để đảm bảo tính nhất quán dữ liệu
  const t = await sequelize.transaction();

  try {
    let totalAmount = 0;

    // 1. Kiểm tra tồn kho của từng sách trong giỏ
    for (const item of cart.items) {
      const book = await Book.findByPk(item.bookId, { transaction: t });
      if (!book) {
        throw new Error(`Sản phẩm với ID ${item.bookId} không tồn tại`);
      }
      if (book.stock < item.quantity) {
        throw new Error(`Sản phẩm "${book.title}" không đủ số lượng trong kho (Hiện còn: ${book.stock})`);
      }
      
      const itemPrice = book.discountPrice || book.price;
      totalAmount += itemPrice * item.quantity;
    }

    // Áp dụng mã giảm giá nếu có
    let discountAmount = 0;
    let finalCode = null;
    if (discountCode) {
      const validation = exports.validateDiscountCode(discountCode, totalAmount);
      discountAmount = validation.discountAmount;
      finalCode = validation.code;
    }

    const finalAmount = Math.max(0, totalAmount - discountAmount);

    // 2. Tạo hóa đơn đơn hàng
    // Nếu chọn Ví điện tử, giả định thanh toán thành công lập tức (PAID), nếu COD thì thanh toán khi nhận hàng (PENDING)
    const paymentStatus = paymentMethod === "E-WALLET" ? "PAID" : "PENDING";

    const order = await Order.create(
      {
        userId,
        fullName,
        phone,
        address,
        paymentMethod: paymentMethod || "COD",
        paymentStatus,
        totalAmount: finalAmount,
        status: "NEW",
        discountCode: finalCode,
        discountAmount,
      },
      { transaction: t }
    );


    // 3. Tạo chi tiết đơn hàng và giảm tồn kho
    for (const item of cart.items) {
      const book = await Book.findByPk(item.bookId, { transaction: t });
      const itemPrice = book.discountPrice || book.price;

      await OrderItem.create(
        {
          orderId: order.id,
          bookId: item.bookId,
          quantity: item.quantity,
          price: itemPrice,
        },
        { transaction: t }
      );

      // Cập nhật tồn kho sách và lượt bán
      book.stock -= item.quantity;
      book.sold += item.quantity;
      await book.save({ transaction: t });
    }

    // 4. Xóa sạch giỏ hàng của người dùng
    await CartItem.destroy({
      where: { cartId: cart.id },
      transaction: t,
    });

    await t.commit();
    return order;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

exports.getOrders = async (userId) => {
  return await Order.findAll({
    where: { userId },
    order: [["createdAt", "DESC"]],
  });
};

exports.getOrderDetails = async (userId, orderId, userRole = "user") => {
  const queryOptions = {
    where: { id: orderId },
    include: [
      {
        model: OrderItem,
        as: "items",
        include: [
          {
            model: Book,
            as: "Book",
          },
        ],
      },
    ],
  };

  const order = await Order.findOne(queryOptions);
  if (!order) throw new Error("Không tìm thấy đơn hàng");

  // Kiểm tra quyền: Chỉ cho phép chủ sở hữu hoặc admin xem chi tiết
  if (userRole !== "admin" && order.userId !== userId) {
    throw new Error("Bạn không có quyền truy cập đơn hàng này");
  }

  return order;
};

exports.cancelOrder = async (userId, orderId) => {
  const order = await Order.findOne({ where: { id: orderId, userId } });
  if (!order) throw new Error("Không tìm thấy đơn hàng của bạn");

  // Quy tắc hủy đơn:
  // 1. Chỉ cho phép hủy trong vòng 30 phút kể từ lúc đặt hàng
  const diffTimeMs = Date.now() - new Date(order.createdAt).getTime();
  const diffMinutes = diffTimeMs / (1000 * 60);

  if (diffMinutes > 30) {
    throw new Error("Không thể hủy hoặc yêu cầu hủy đơn hàng đã đặt quá 30 phút.");
  }

  // 2. Xử lý theo từng trạng thái đơn hàng:
  // - Nếu là NEW hoặc CONFIRMED: Hủy trực tiếp, hoàn trả kho hàng
  // - Nếu là PREPARING (Shop đang chuẩn bị): Chuyển thành trạng thái gửi yêu cầu hủy cho shop duyệt (CANCEL_REQUESTED)
  // - Các trạng thái khác: Không được phép hủy
  if (order.status === "NEW" || order.status === "CONFIRMED") {
    const t = await sequelize.transaction();
    try {
      order.status = "CANCELLED";
      if (order.paymentMethod === "E-WALLET") {
        order.paymentStatus = "FAILED"; // Đánh dấu hoàn tiền / hủy thanh toán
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
      return { success: true, message: "Đơn hàng đã được hủy thành công", data: order };
    } catch (err) {
      await t.rollback();
      throw err;
    }
  } else if (order.status === "PREPARING") {
    order.status = "CANCEL_REQUESTED";
    await order.save();
    return {
      success: true,
      message: "Yêu cầu hủy đơn hàng đã được gửi tới cửa hàng do đơn hàng đang trong quá trình chuẩn bị.",
      data: order,
    };
  } else if (order.status === "CANCEL_REQUESTED") {
    throw new Error("Yêu cầu hủy đơn hàng này đang chờ được xử lý.");
  } else if (order.status === "CANCELLED") {
    throw new Error("Đơn hàng này đã được hủy trước đó.");
  } else {
    throw new Error("Không thể hủy đơn hàng do đơn hàng đã được giao cho đơn vị vận chuyển hoặc hoàn thành.");
  }
};
