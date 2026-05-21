const { DataTypes } = require("sequelize");
const sequelize = require("../config/db.js"); 

const db = {};

const Book = require("./book.model");
const Cart = require("./cart.model");
const CartItem = require("./cartItem.model");
const User = require("./user.model");
const Order = require("./order.model");
const OrderItem = require("./orderItem.model");

db.Book = Book;
db.Cart = Cart;
db.CartItem = CartItem;
db.User = User;
db.Order = Order;
db.OrderItem = OrderItem;

Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;

module.exports = db;