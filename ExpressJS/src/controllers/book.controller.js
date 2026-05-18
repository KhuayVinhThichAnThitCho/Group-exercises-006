const bookService = require("../services/book.service");

// 1. LẤY DANH SÁCH SÁCH + FILTER + SEARCH + PHÂN TRANG
exports.getBooks = async (req, res) => {
  try {
    const result = await bookService.getAllBooks(req.query);

    res.status(200).json({
      success: true,
      count: result.totalBooks,
      totalPages: result.totalPages,
      currentPage: result.currentPage,
      data: result.books,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. LẤY CHI TIẾT 1 CUỐN SÁCH
exports.getBookDetail = async (req, res) => {
  try {
    const result = await bookService.getBookById(req.params.id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy cuốn sách này!",
      });
    }

    res.status(200).json({
      success: true,
      data: result.book,
      relatedBooks: result.relatedBooks,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. LẤY 10 SÁCH BÁN CHẠY NHẤT
exports.getBestSellerBooks = async (req, res) => {
  try {
    const books = await bookService.getBestSellerBooks();

    res.status(200).json({
      success: true,
      data: books,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. LẤY 10 SÁCH XEM NHIỀU NHẤT
exports.getMostViewedBooks = async (req, res) => {
  try {
    const books = await bookService.getMostViewedBooks();

    res.status(200).json({
      success: true,
      data: books,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};