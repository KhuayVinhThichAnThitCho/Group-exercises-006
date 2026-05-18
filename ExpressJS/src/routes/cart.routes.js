const router = require("express").Router();
const cartController = require("../controllers/cart.controller");

router.post("/add", cartController.addToCart);

module.exports = router;