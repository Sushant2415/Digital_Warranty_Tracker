const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const {
  registerUser,
  loginUser,
  getMe,
  protect,
  resetPassword,
} = require("../controllers/authController");

// User registration & login
router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);

// Password reset controller (OTP/email based)
router.post("/reset-password", resetPassword);

// 🔐 Simple Password Reset Route (without token/OTP)
router.post("/simple-forgot-password", async (req, res) => {
  const { email, newPassword, confirmPassword } = req.body;

  if (!email || !newPassword || !confirmPassword) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (newPassword.length < 8) {
    return res
      .status(400)
      .json({ message: "Password must be at least 8 characters" });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match" });
  }

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res
        .status(404)
        .json({ message: "User not found with this email" });
    }

    // 🔒 Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;

    // Optional: clear any reset token if previously set
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.json({ message: "Password reset successful!" });
  } catch (error) {
    console.error("❌ Error in forgot-password route:", error);
    res.status(500).json({ message: "Server error. Please try again later." });
  }
});

module.exports = router;
