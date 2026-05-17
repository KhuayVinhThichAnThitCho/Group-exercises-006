const bookService = require("../services/book.service");

// 1. Lấy danh sách sách kèm bộ lọc, tìm kiếm & PHÂN TRANG 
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
      message: error.message 
    });
  }
};  


// 2. Lấy chi tiết sản phẩm sách theo ID 
exports.getBookDetail = async (req, res) => {
  try {
    const result = await bookService.getBookById(req.params.id);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy cuốn sách này!"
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
      message: error.message 
    });
  }
};