// backend/controllers/uploadController.js
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

const uploadImage = async (req, res) => {
  try {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "warrantrix_uploads" },
      (error, result) => {
        if (error) {
          console.error("Cloudinary Error:", error);
          return res.status(500).json({ error: "Cloudinary upload failed" });
        }
        return res.status(200).json({ secure_url: result.secure_url });
      }
    );

    streamifier.createReadStream(req.file.buffer).pipe(stream);
  } catch (err) {
    console.error("Upload Error:", err);
    res.status(500).json({ error: "Upload failed", details: err.message });
  }
};

module.exports = { uploadImage };
