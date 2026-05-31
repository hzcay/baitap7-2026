const express = require("express");
const cors = require("cors");
require("dotenv").config();

const sequelize = require("./config/db");
require("./models"); // Initialize models and associations
const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/product.routes");
const shopRoutes = require("./routes/shop.routes");
const seedProducts = require("./services/product.seeder");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/shop", shopRoutes);

app.get("/", (req, res) => {
  res.json({ message: "API Security MySQL Sequelize running..." });
});

const PORT = process.env.PORT || 3000;

sequelize
  .sync({ alter: true })
  .then(async () => {
    console.log("Database synced successfully");
    await seedProducts();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database sync failed:", error.message);
  });

// Nodemon trigger reload to run 12-item seeder