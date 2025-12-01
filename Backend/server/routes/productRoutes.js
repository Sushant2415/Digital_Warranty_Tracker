const express = require("express");
const router = express.Router();

const {
  addProduct,
  getUserProducts,
  deleteProduct,
  updateProduct,
} = require("../controllers/productController");

const { protect } = require("../controllers/authController");

router.post("/add", protect, addProduct);
router.get("/my-products", protect, getUserProducts);
router.delete("/:id", protect, deleteProduct);
router.put("/:id", protect, updateProduct);

module.exports = router;
