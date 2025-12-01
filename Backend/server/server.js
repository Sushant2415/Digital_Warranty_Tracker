const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// CORS config
const corsOptions = {
  origin: "http://127.0.0.1:5500",
  credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json());

// Frontend static files serve 
const frontendPath = path.join(__dirname, "..", "..", "Frontend");
app.use(express.static(frontendPath));

// Routes
const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const uploadRoute = require("./routes/uploadRoute");

app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/upload", uploadRoute);

// Frontend Connection
app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB Atlas");
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Server start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
