document.addEventListener("DOMContentLoaded", () => {
  console.log("✅ forgot.js loaded");

  const forgotForm = document.getElementById("forgotForm");

  if (!forgotForm) {
    console.warn("❗ forgotForm not found in DOM");
    return;
  }

  // 🧩 Reusable top-toast alert
  const showAlert = (icon, title, text) => {
    Swal.fire({
      icon,
      title,
      text,
      position: "top",
      toast: true,
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      background: "#fff",
      width: "320px",
      padding: "0.75rem",
    });
  };

  forgotForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    console.log("🟡 Forgot form submitted");

    const email = document.getElementById("email").value.trim();
    const newPassword = document.getElementById("newPassword").value.trim();
    const confirmPassword = document
      .getElementById("confirmPassword")
      .value.trim();

    // === 🚫 Check for empty fields ===
    if (!email || !newPassword || !confirmPassword) {
      console.log("⚠️ Empty fields");
      showAlert(
        "warning",
        "All fields are required",
        "Please fill in all the fields to proceed."
      );
      return;
    }

    // === 🔍 Email validation ===
    const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!emailPattern.test(email)) {
      console.log("❌ Invalid email format");
      showAlert(
        "error",
        "Invalid Email Format",
        "Please enter a valid email address."
      );
      return;
    }

    // === 🔐 Password checks ===
    if (newPassword.length < 8) {
      console.log("❌ Password too short");
      showAlert(
        "error",
        "Password Too Short",
        "Password must be at least 8 characters long."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      console.log("❌ Passwords do not match");
      showAlert(
        "error",
        "Passwords Do Not Match",
        "Please make sure both passwords match."
      );
      return;
    }

    // === 🔁 Send request to backend ===
    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/simple-forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, newPassword, confirmPassword }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.log("❌ Backend returned error", data);
        showAlert(
          "error",
          "Reset Failed",
          data.message || "Something went wrong. Try again."
        );
        return;
      }

      // ✅ Success
      console.log("✅ Password reset successful");
      showAlert(
        "success",
        data.message || "You can now log in with your new password."
      );

      forgotForm.reset();
    } catch (err) {
      console.error("❌ Network/server error:", err);
      showAlert(
        "error",
        "Server Error",
        "Could not connect to backend. Please try again later."
      );
    }
  });
});
