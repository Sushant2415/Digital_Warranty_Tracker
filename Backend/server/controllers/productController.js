const Product = require("../models/Product");

// ADD PRODUCT
const addProduct = async (req, res) => {
  try {
    const {
      productName,
      brand,
      category,
      purchaseDate,
      warrantyMonths,
      imageUrl,
      notes,
    } = req.body;

    // ✅ Required fields validation
    if (!productName || !purchaseDate || !imageUrl || warrantyMonths == null) {
      return res.status(400).json({ msg: "Missing required fields" });
    }

    // ✅ Create new product
    const newProduct = new Product({
      user: req.user._id, // from auth middleware
      productName,
      brand,
      category: category || "Uncategorized",
      purchaseDate,
      warrantyMonths,
      imageUrl,
      notes: notes || "",
    });

    await newProduct.save();
    res.status(201).json({ msg: "Product added", product: newProduct });
  } catch (err) {
    console.error("Add Product Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

// GET USER PRODUCTS
const getUserProducts = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    // ✅ Enhance products with expiry calculation
    const enhancedProducts = products.map((product) => {
      const purchaseDate = new Date(product.purchaseDate);
      const warrantyMonths = product.warrantyMonths || 0;
      const expiryDate = new Date(purchaseDate);
      expiryDate.setMonth(expiryDate.getMonth() + warrantyMonths);

      const today = new Date();
      const isExpired = expiryDate < today;
      const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

      return {
        ...product._doc,
        expiryDate,
        isExpired,
        daysLeft: isExpired ? 0 : daysLeft,
      };
    });

    res.status(200).json(enhancedProducts);
  } catch (err) {
    console.error("Get Products Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ msg: "Product not found" });
    }

    if (product.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ msg: "Not authorized to delete this product" });
    }

    await Product.deleteOne({ _id: req.params.id });
    res.status(200).json({ msg: "Product deleted successfully" });
  } catch (err) {
    console.error("Delete Product Error:", err.message);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ msg: "Product not found" });

    if (product.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ msg: "Not authorized" });
    }

    // ✅ Update fields
    product.productName = req.body.productName || product.productName;
    product.brand = req.body.brand || product.brand;
    product.category = req.body.category || product.category;
    product.purchaseDate = req.body.purchaseDate || product.purchaseDate;
    product.warrantyMonths =
      req.body.warrantyMonths != null
        ? req.body.warrantyMonths
        : product.warrantyMonths;
    product.imageUrl = req.body.imageUrl || product.imageUrl;
    product.notes = req.body.notes ?? product.notes;

    await product.save();
    res.status(200).json({ msg: "Product updated successfully", product });
  } catch (err) {
    console.error("Update Product Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

module.exports = {
  addProduct,
  getUserProducts,
  deleteProduct,
  updateProduct,
};
