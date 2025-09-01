const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config(); // Load environment variables

const app = express();
app.use(express.json());
app.use(cors());

console.log("MONGO_URI:", process.env.MONGO_URI);
console.log("JWT_SECRET:", process.env.JWT_SECRET);
console.log("EMAIL:", process.env.EMAIL);
console.log("FRONTEND_URL:", process.env.FRONTEND_URL);

const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://piyushbhakre07:jieQM9YjYoi3LaPZ@resourcemanagement.9altgrj.mongodb.net/";
const PORT = process.env.PORT || 5000;

// ✅ MongoDB Connection
mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// ✅ Import Routes
const customerRoutes = require("./routes/customer");
const authRoutes = require("./routes/auth");

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);

// ✅ Error Handling Middleware
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.stack);
  res
    .status(500)
    .json({ message: "Something went wrong!", error: err.message });
});

// ✅ Start Server
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
