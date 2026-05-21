const express = require("express");
const cors = require("cors");
require("dotenv").config();

const sequelize = require("./config/db");
const authRoutes = require("./routes/auth.routes");
const bookRoutes = require("./routes/book.routes");
const seedBooks = require('./seeders/book.seed');

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/cart", require("./routes/cart.routes"));
app.use("/api/orders", require("./routes/order.routes"));
app.use("/api/admin", require("./routes/admin.routes"));

app.get("/", (req, res) => {
  res.json({ message: "API Security MySQL Sequelize running..." });
});

const PORT = process.env.PORT || 3000;

sequelize
  .sync({ alter: true })
  .then(async () => { 
    console.log("Database synced successfully");
    await seedBooks();

    // Job quét tự động xác nhận đơn hàng mới sau 30 phút
    const { Order } = require("./models");
    const { Op } = require("sequelize");
    setInterval(async () => {
      try {
        const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
        const [updatedCount] = await Order.update(
          { 
            status: "CONFIRMED",
            confirmedAt: new Date()
          },
          {
            where: {
              status: "NEW",
              createdAt: {
                [Op.lte]: thirtyMinutesAgo,
              },
            },
          }
        );
        if (updatedCount > 0) {
          console.log(`[Scheduler] Tự động xác nhận thành công ${updatedCount} đơn hàng mới đã quá 30 phút.`);
        }
      } catch (error) {
        console.error("[Scheduler] Lỗi trong job tự động xác nhận đơn hàng:", error.message);
      }
    }, 60 * 1000); // Chạy định kỳ mỗi phút

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database sync failed:", error.message);
  });