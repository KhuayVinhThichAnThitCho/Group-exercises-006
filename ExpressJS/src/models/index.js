const { DataTypes } = require("sequelize");
// Import trực tiếp đối tượng sequelize đã được khởi tạo từ file db.js
const sequelize = require("../config/db.js"); 

const db = {};

// IMPORT KIỂU CLASS: require file model vào trước, sau đó gọi hàm init (hoặc tự nó đã init bên trong file model)
const Book = require("./book.model");
const Cart = require("./cart.model");
const CartItem = require("./cartItem.model");
const User = require("./user.model");

// Đưa các model vào đối tượng db để các service khác require sử dụng
db.Book = Book;
db.Cart = Cart;
db.CartItem = CartItem;
db.User = User;

// Tự động quét và kích hoạt các hàm thiết lập quan hệ (associate) giữa các bảng
Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;

module.exports = db;