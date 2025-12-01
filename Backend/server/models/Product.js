const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    productName: { type: String, required: true },
    brand: { type: String },
    category: { type: String, default: "Uncategorized", trim: true },
    purchaseDate: { type: Date },
    expiryDate: { type: Date },
    warrantyMonths: { type: Number },
    imageUrl: { type: String },
    notes: { type: String, trim: true }, // ✅ Added notes field
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
