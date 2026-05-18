const express = require("express");
const router = express.Router();

const bookController = require("../controllers/book.controller");

// Lấy danh sách sách + filter + pagination
router.get("/", bookController.getBooks);

// Lấy 10 sách bán chạy nhất
router.get("/best-sellers", bookController.getBestSellerBooks);

// Lấy 10 sách xem nhiều nhất
router.get("/most-viewed", bookController.getMostViewedBooks);

// Lấy chi tiết sách theo ID
router.get("/:id", bookController.getBookDetail);

module.exports = router;