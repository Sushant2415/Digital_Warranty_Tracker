// backend/routes/upload.js
const express = require("express");
const multer = require("multer");
const { uploadImage } = require("../controllers/uploadController");

const router = express.Router();

// ✅ Memory storage for file streaming
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/", upload.single("image"), uploadImage);

module.exports = router;
