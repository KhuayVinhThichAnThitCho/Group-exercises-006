const Book = require("../models/book.model");
const sequelize = require("../config/db");

const seedBooks = async () => {
  try {
    await sequelize.query("SET FOREIGN_KEY_CHECKS = 0;");
    await Book.destroy({
      where: {},
      truncate: true,
    });
    await sequelize.query("SET FOREIGN_KEY_CHECKS = 1;");

    const dummyBooks = [
      {
        title: "Đắc Nhân Tâm",
        author: "Dale Carnegie",
        price: 86000,
        description: "Nghệ thuật giao tiếp và ứng xử để thành công.",
        images: "https://covers.openlibrary.org/b/id/10521270-L.jpg",
        category: "Kỹ năng sống",
        stock: 50,
        sold: 120,
        views: 450,
      },

      {
        title: "Nhà Giả Kim",
        author: "Paulo Coelho",
        price: 79000,
        description: "Hành trình theo đuổi ước mơ của Santiago.",
        images: "https://covers.openlibrary.org/b/id/8231856-L.jpg",
        category: "Văn học",
        stock: 35,
        sold: 95,
        views: 320,
      },

      {
        title: "Tuổi Trẻ Đáng Giá Bao Nhiêu",
        author: "Rosie Nguyễn",
        price: 99000,
        description: "Cuốn sách truyền cảm hứng cho người trẻ.",
        images: "https://covers.openlibrary.org/b/id/11153223-L.jpg",
        category: "Kỹ năng sống",
        stock: 20,
        sold: 210,
        views: 780,
      },

      {
        title: "Cha Giàu Cha Nghèo",
        author: "Robert Kiyosaki",
        price: 98000,
        description: "Tư duy tài chính và tự do tiền bạc.",
        images: "https://covers.openlibrary.org/b/id/240726-L.jpg",
        category: "Kinh tế",
        stock: 40,
        sold: 85,
        views: 260,
      },

      {
        title: "Think And Grow Rich",
        author: "Napoleon Hill",
        price: 105000,
        description: "13 nguyên tắc làm giàu nổi tiếng.",
        images: "https://covers.openlibrary.org/b/id/8225631-L.jpg",
        category: "Kinh tế",
        stock: 22,
        sold: 64,
        views: 180,
      },

      {
        title: "Cây Cam Ngọt Của Tôi",
        author: "José Mauro",
        price: 89000,
        description: "Câu chuyện cảm động về tuổi thơ.",
        images: "https://covers.openlibrary.org/b/id/10594765-L.jpg",
        category: "Văn học",
        stock: 15,
        sold: 145,
        views: 510,
      },

      {
        title: "Dám Bị Ghét",
        author: "Ichiro Kishimi",
        price: 110000,
        description: "Triết lý sống tự do và hạnh phúc.",
        images: "https://covers.openlibrary.org/b/id/10909258-L.jpg",
        category: "Kỹ năng sống",
        stock: 30,
        sold: 40,
        views: 210,
      },

      {
        title: "Atomic Habits",
        author: "James Clear",
        price: 145000,
        description: "Xây dựng thói quen tốt mỗi ngày.",
        images: "https://covers.openlibrary.org/b/id/12687806-L.jpg",
        category: "Kỹ năng sống",
        stock: 18,
        sold: 180,
        views: 690,
      },

      {
        title: "Lược Sử Thời Gian",
        author: "Stephen Hawking",
        price: 150000,
        description: "Khám phá vũ trụ và thời gian.",
        images: "https://covers.openlibrary.org/b/id/240727-L.jpg",
        category: "Văn học",
        stock: 12,
        sold: 25,
        views: 130,
      },

      {
        title: "Tư Duy Nhanh Và Chậm",
        author: "Daniel Kahneman",
        price: 175000,
        description: "Cách não bộ đưa ra quyết định.",
        images: "https://covers.openlibrary.org/b/id/11111111-L.jpg",
        category: "Kỹ năng sống",
        stock: 14,
        sold: 32,
        views: 170,
      },

      {
        title: "English Grammar In Use",
        author: "Raymond Murphy",
        price: 180000,
        description: "Sách ngữ pháp tiếng Anh nổi tiếng.",
        images: "https://covers.openlibrary.org/b/id/8235116-L.jpg",
        category: "Ngoại ngữ",
        stock: 25,
        sold: 75,
        views: 280,
      },

      {
        title: "Hack Não 1500",
        author: "Nguyễn Anh Đức",
        price: 120000,
        description: "Học từ vựng tiếng Anh siêu tốc.",
        images: "https://covers.openlibrary.org/b/id/9876543-L.jpg",
        category: "Ngoại ngữ",
        stock: 30,
        sold: 110,
        views: 430,
      },

      {
        title: "Muôn Kiếp Nhân Sinh",
        author: "Nguyên Phong",
        price: 165000,
        description: "Những câu chuyện nhân quả sâu sắc.",
        images: "https://covers.openlibrary.org/b/id/10555555-L.jpg",
        category: "Văn học",
        stock: 21,
        sold: 90,
        views: 340,
      },

      {
        title: "Không Gia Đình",
        author: "Hector Malot",
        price: 87000,
        description: "Tác phẩm văn học kinh điển Pháp.",
        images: "https://covers.openlibrary.org/b/id/8231990-L.jpg",
        category: "Văn học",
        stock: 19,
        sold: 55,
        views: 220,
      },

      {
        title: "Sherlock Holmes",
        author: "Arthur Conan Doyle",
        price: 132000,
        description: "Tuyển tập trinh thám kinh điển.",
        images: "https://covers.openlibrary.org/b/id/8221251-L.jpg",
        category: "Văn học",
        stock: 16,
        sold: 68,
        views: 310,
      },

      {
        title: "IELTS Cambridge 15",
        author: "Cambridge",
        price: 210000,
        description: "Luyện đề IELTS chuẩn quốc tế.",
        images: "https://covers.openlibrary.org/b/id/10400001-L.jpg",
        category: "Ngoại ngữ",
        stock: 28,
        sold: 45,
        views: 240,
      },

      {
        title: "The Lean Startup",
        author: "Eric Ries",
        price: 170000,
        description: "Khởi nghiệp tinh gọn hiệu quả.",
        images: "https://covers.openlibrary.org/b/id/6979861-L.jpg",
        category: "Kinh tế",
        stock: 13,
        sold: 22,
        views: 120,
      },

      {
        title: "Zero To One",
        author: "Peter Thiel",
        price: 156000,
        description: "Xây dựng startup khác biệt.",
        images: "https://covers.openlibrary.org/b/id/8370226-L.jpg",
        category: "Kinh tế",
        stock: 17,
        sold: 19,
        views: 100,
      },

      {
        title: "Marketing 4.0",
        author: "Philip Kotler",
        price: 142000,
        description: "Marketing trong thời đại số.",
        images: "https://covers.openlibrary.org/b/id/8235080-L.jpg",
        category: "Kinh tế",
        stock: 20,
        sold: 53,
        views: 190,
      },

      {
        title: "Totto-Chan Bên Cửa Sổ",
        author: "Tetsuko Kuroyanagi",
        price: 93000,
        description: "Câu chuyện giáo dục đầy nhân văn.",
        images: "https://covers.openlibrary.org/b/id/8234146-L.jpg",
        category: "Văn học",
        stock: 24,
        sold: 88,
        views: 370,
      },
    ];

    await Book.bulkCreate(dummyBooks);

    console.log("✅ Seed sách thành công!");
  } catch (error) {
    console.error("❌ Lỗi seed sách:", error);
  }
};

module.exports = seedBooks;