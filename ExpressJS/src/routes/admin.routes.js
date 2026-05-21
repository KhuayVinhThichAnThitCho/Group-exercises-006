const router = require("express").Router();
const adminController = require("../controllers/admin.controller");
const { authMiddleware, adminMiddleware } = require("../middlewares/auth.middleware");

// Tất cả các route quản trị đều yêu cầu đăng nhập và có quyền admin
router.use(authMiddleware);
router.use(adminMiddleware);

router.get("/orders", adminController.getAllOrders);
router.put("/orders/:id/status", adminController.updateOrderStatus);

module.exports = router;
