const router = require("express").Router();
const orderController = require("../controllers/order.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");

// Tất cả các route đơn hàng đều yêu cầu đăng nhập
router.use(authMiddleware);

router.post("/validate-discount", orderController.validateDiscount);
router.post("/", orderController.placeOrder);
router.get("/", orderController.getOrders);
router.get("/:id", orderController.getOrderDetails);
router.post("/:id/cancel", orderController.cancelOrder);

module.exports = router;
