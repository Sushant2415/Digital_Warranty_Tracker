const express = require("express");
const multer = require("multer");
const cloudinary = require("../config/cloudinary");

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image file found" });
    }

    const stream = cloudinary.uploader.upload_stream(
      { folder: "warrantrix_uploads" },
      (error, result) => {
        if (error) {
          console.error("❌ Cloudinary error:", error);
          return res.status(500).json({ error: "Cloudinary upload failed" });
        }

        console.log("✅ Upload Success:", result.secure_url);
        return res.status(200).json({ secure_url: result.secure_url });
      }
    );

    stream.end(req.file.buffer);
  } catch (err) {
    console.error("❌ Unexpected Error:", err);
    res.status(500).json({ error: "Unexpected server error" });
  }
});

module.exports = router;
