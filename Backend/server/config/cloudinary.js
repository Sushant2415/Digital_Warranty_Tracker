// backend/config/cloudinary.js

const cloudinary = require("cloudinary").v2;
require("dotenv").config(); // ✅ ensure env variables are loaded

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

console.log("🌩️ Cloudinary config loaded:", {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  // api_secret: 'hidden' ✅ Don’t log secrets in production
});

module.exports = cloudinary;
