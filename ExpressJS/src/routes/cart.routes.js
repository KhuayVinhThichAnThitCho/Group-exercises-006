const router = require("express").Router();
const cartController = require("../controllers/cart.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");

// Tất cả các route giỏ hàng đều yêu cầu đăng nhập
router.use(authMiddleware);

router.get("/", cartController.getCart);
router.post("/add", cartController.addToCart);
router.post("/update", cartController.updateQuantity);
router.delete("/remove/:bookId", cartController.removeFromCart);
router.delete("/clear", cartController.clearCart);

module.exports = router;