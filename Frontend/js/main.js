const CLOUD_NAME = "dtefpyyl1";
const UPLOAD_PRESET = "my_preset";

const handleFileChange = async (e) => {
  const file = e.target.files[0];
  if (!file) return console.error("❌ No file selected");

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await res.json();

    if (data.secure_url) {
      document.getElementById("imageUrl").value = data.secure_url;
      console.log("✅ Image uploaded:", data.secure_url);
    } else {
      throw new Error("No secure_url from Cloudinary");
    }
  } catch (err) {
    console.error("Image upload failed:", err);
    Swal.fire({
      icon: "error",
      title: "Image upload failed",
      toast: true,
      position: "top",
      showConfirmButton: false,
      timer: 2000,
    });
  }
};

// 🔁 Handle standalone upload form
const uploadForm = document.getElementById("uploadForm");
if (uploadForm) {
  uploadForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const file = document.getElementById("imageInput").files[0];
    if (!file) return console.error("❌ No file selected");

    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.secure_url) {
        console.log("✅ Uploaded image URL:", data.secure_url);
      } else {
        console.error("❌ No URL received from backend:", data);
      }
    } catch (err) {
      console.error("❌ Upload failed:", err);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const logoutBtn = document.getElementById("logoutBtn");
  const addProductBtn = document.getElementById("addProductBtn");
  const addProductForm = document.getElementById("addProductForm");
  const productsGrid = document.getElementById("productsGrid");
  const searchInput = document.getElementById("searchInput");
  const filterSelect = document.getElementById("filterSelect");
  const categoryFilter = document.getElementById("categoryFilter");
  const exportBtn = document.getElementById("exportBtn");

  // image inputs
  const productImageInput = document.getElementById("productImage");
  if (productImageInput) {
    productImageInput.addEventListener("change", handleFileChange);
  }
  const standaloneImageInput = document.getElementById("imageInput");
  if (standaloneImageInput) {
    standaloneImageInput.addEventListener("change", handleFileChange);
  }

  let allProducts = [];

  function showToast(icon, title) {
    return Swal.fire({
      icon,
      title,
      toast: true,
      position: "top",
      showConfirmButton: false,
      timer: 2000,
    });
  }

  // =================== Login ===================
  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail")?.value.trim();
    const password = document.getElementById("loginPassword")?.value.trim();

    if (!email || !password)
      return showToast("warning", "Both fields are required");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return showToast("error", "Invalid email format");

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) return showToast("error", data.msg || "Login failed");

      localStorage.setItem("token", data.token);
      showToast("success", "Login successful").then(() => {
        window.location.href = "dashboard.html";
      });
    } catch (err) {
      console.error(err);
      showToast("error", "Server error");
    }
  });

  // =================== Register ===================
  registerForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("name")?.value.trim();
    const fullName = document.getElementById("fname")?.value.trim();
    const email = document.getElementById("registerEmail")?.value.trim();
    const phone = document.getElementById("phone")?.value.trim();
    const password = document.getElementById("registerPassword")?.value.trim();
    const confirmPassword = document
      .getElementById("confirmPassword")
      ?.value.trim();

    if (!name || !fullName || !email || !phone || !password || !confirmPassword)
      return showToast("warning", "All fields are required");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return showToast("error", "Invalid email format");
    if (!/^\d{10}$/.test(phone))
      return showToast("error", "Phone must be 10 digits");
    if (password.length < 8)
      return showToast("error", "Password must be at least 8 characters");
    if (password !== confirmPassword)
      return showToast("error", "Passwords do not match");

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, fullName, email, phone, password }),
      });

      const data = await res.json();
      if (!res.ok) return showToast("error", data.msg || "Registration failed");

      showToast("success", "Account created").then(() => {
        window.location.href = "login.html";
      });
    } catch (err) {
      console.error(err);
      showToast("error", "Server error");
    }
  });

  // If products grid exists but user not logged in
  if (productsGrid && !token) {
    return Swal.fire({
      icon: "warning",
      title: "Please login first.",
      toast: true,
      position: "top",
      showConfirmButton: false,
      timer: 2000,
    }).then(() => (window.location.href = "login.html"));
  }

  logoutBtn?.addEventListener("click", () => {
    Swal.fire({
      title: "Are you sure you want to logout?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, logout",
      cancelButtonText: "No, stay",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("token");
        Swal.fire({
          icon: "success",
          title: "You have been logged out.",
          toast: true,
          position: "top",
          showConfirmButton: false,
          timer: 1500,
        }).then(() => {
          window.location.href = "login.html";
        });
      }
    });
  });

  // =================== Warranty Calculation ===================
  document
    .getElementById("purchaseDate")
    ?.addEventListener("change", updateExpiry);
  document
    .getElementById("warrantyMonths")
    ?.addEventListener("input", updateExpiry);

  function updateExpiry() {
    const purchaseDate = document.getElementById("purchaseDate").value;
    const warrantyMonths = parseInt(
      document.getElementById("warrantyMonths").value
    );
    if (purchaseDate && warrantyMonths) {
      const pd = new Date(purchaseDate);
      pd.setMonth(pd.getMonth() + warrantyMonths);
      document.getElementById("expiryDate").value = pd
        .toISOString()
        .split("T")[0];
    }
  }

  addProductBtn?.addEventListener("click", () => {
    if (addProductForm.style.display === "block") {
      resetForm();
    } else {
      addProductForm.style.display = "block";
      addProductBtn.textContent = "Cancel";
      addProductForm.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  addProductForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const productId = document.getElementById("productId").value.trim();
    const isEditing = Boolean(productId);
    const imageUrl = document.getElementById("imageUrl").value.trim();
    if (!imageUrl)
      return showToast("warning", "Please wait for image to upload");

    const product = {
      productName: document.getElementById("productName").value.trim(),
      brand: document.getElementById("brand").value.trim(),
      purchaseDate: document.getElementById("purchaseDate").value,
      warrantyMonths: parseInt(document.getElementById("warrantyMonths").value),
      expiryDate: document.getElementById("expiryDate").value,
      imageUrl: document.getElementById("imageUrl").value.trim(),
      notes: document.getElementById("notes")?.value.trim() || "",

      category:
        document.getElementById("productCategory")?.value || "Uncategorized",
    };

    if (
      !product.productName ||
      !product.brand ||
      !product.purchaseDate ||
      isNaN(product.warrantyMonths) ||
      !product.expiryDate ||
      !product.imageUrl
    ) {
      return showToast("error", "Please fill all fields properly");
    }

    const url = isEditing
      ? `http://localhost:5000/api/products/${productId}`
      : "http://localhost:5000/api/products/add";
    const method = isEditing ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(product),
      });

      const data = await res.json();
      if (!res.ok) return showToast("error", data.msg || "Action failed");

      showToast("success", isEditing ? "Product updated" : "Product added");
      resetForm();
      fetchAndRenderProducts();
    } catch (err) {
      console.error(err);
      showToast("error", "Server error");
    }
  });

  function resetForm() {
    addProductForm.reset();
    document.getElementById("productId").value = "";
    addProductForm.style.display = "none";
    addProductBtn.textContent = "Add Product";
  }

  window.editProduct = (id) => {
    fetch("http://localhost:5000/api/products/my-products", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((products) => {
        if (!Array.isArray(products)) {
          console.error("Expected products array, got:", products);
          return showToast("error", "Failed to fetch products");
        }

        console.log("editProduct called with id:", id);
        const product = products.find((p) => String(p._id) === String(id));
        if (!product) {
          console.error(
            "Product not found in fetched products. Products list:",
            products
          );
          return showToast("error", "Product not found");
        }

        document.getElementById("productId").value = product._id;
        document.getElementById("productName").value = product.productName;
        document.getElementById("brand").value = product.brand;
        document.getElementById("purchaseDate").value =
          product.purchaseDate.split("T")[0];
        document.getElementById("warrantyMonths").value =
          product.warrantyMonths;
        document.getElementById("expiryDate").value =
          product.expiryDate.split("T")[0];
        document.getElementById("notes").value = product.notes || "";
        document.getElementById("imageUrl").value = product.imageUrl || "";

        // Safely set category select (case-insensitive match)
        const selectEl = document.getElementById("productCategory");
        if (selectEl) {
          const categoryValue = product.category || "Uncategorized";
          const options = Array.from(selectEl.options);
          const matched = options.find(
            (opt) => opt.value.toLowerCase() === categoryValue.toLowerCase()
          );
          selectEl.value = matched ? matched.value : options[0].value;
        }

        addProductForm.style.display = "block";
        addProductBtn.textContent = "Cancel";
        setTimeout(() => {
          addProductForm.scrollIntoView({ behavior: "smooth", block: "start" });
          document.getElementById("productName").focus();
        }, 100);
      })
      .catch((err) => {
        console.error(err);
        showToast("error", "Failed to fetch product");
      });

    addProductForm.classList.add("highlight-flash");
    setTimeout(() => {
      addProductForm.classList.remove("highlight-flash");
    }, 1300);
  };

  window.deleteProduct = (id) => {
    Swal.fire({
      title: "Delete Product?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (!result.isConfirmed) return;
      fetch(`http://localhost:5000/api/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then(() => {
          showToast("success", "Product Deleted");
          fetchAndRenderProducts();
        })
        .catch(() => showToast("error", "Server error"));
    });
  };

  // Attach filter event listeners (search / status / category)
  searchInput?.addEventListener("input", filterAndSearch);
  filterSelect?.addEventListener("change", filterAndSearch);
  categoryFilter?.addEventListener("change", filterAndSearch);

  // ========== Filtering using allProducts array (safer) ==========
  function filterAndSearch() {
    const search = searchInput?.value.toLowerCase() || "";
    const status = filterSelect?.value || "all";
    const category = categoryFilter?.value || "All";

    // if nothing is selected -> show all
    if (
      status === "all" &&
      (category === "All" || category === "") &&
      !search
    ) {
      renderProducts(allProducts);
      updateSmartIndicators(allProducts);
      updateWarrantyChart(allProducts);
      return;
    }

    const now = new Date();
    const soon = new Date();
    soon.setDate(now.getDate() + 30);

    const filtered = allProducts.filter((p) => {
      const nameMatch =
        (p.productName || "").toLowerCase().includes(search) ||
        (p.brand || "").toLowerCase().includes(search);

      const categoryMatch =
        category === "All" ||
        category === "" ||
        (p.category || "Uncategorized") === category;

      let statusMatch = true;
      const expiryDate = new Date(p.expiryDate);
      if (status === "valid") statusMatch = expiryDate > now;
      else if (status === "expired") statusMatch = expiryDate <= now;
      else if (status === "expiringSoon")
        statusMatch = expiryDate > now && expiryDate <= soon;

      return nameMatch && categoryMatch && statusMatch;
    });

    // If status wants sorted list (optional)
    if (status === "valid" || status === "expired") {
      filtered.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
    }

    renderProducts(filtered);
    updateSmartIndicators(filtered);
    updateWarrantyChart(filtered);
  }

  // 🎨 Renders product cards to the UI
  function renderProducts(products) {
    if (!productsGrid) return;
    productsGrid.innerHTML = "";

    if (!products.length) {
      productsGrid.innerHTML = `<div class="no-products">No Products Found</div>`;
      return;
    }

    products.forEach((p) => {
      const expiry = new Date(p.expiryDate);
      const now = new Date();
      const daysLeft = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
      const isExpired = expiry < now;
      const statusText = isExpired
        ? "Expired"
        : `Valid (${daysLeft} days left)`;
      const badgeClass = isExpired ? "badge-expired" : "badge-valid";

      const card = document.createElement("div");
      card.className = "product-card";

      // data attributes kept in case you need them later
      card.setAttribute("data-category", p.category || "Uncategorized");
      card.setAttribute("data-expiry", p.expiryDate);

      // Use h4 so filter functions querying h4 will match
      card.innerHTML = `
  <div class="image-wrapper">
    <img src="${p.imageUrl}" alt="${p.productName}" />
  </div>
  <div class="product-info">
    <h4>${p.productName}</h4>
    <p>${p.brand}</p>
  </div>
  <div class="product-info">
    <p><strong>Purchase:</strong> ${new Date(p.purchaseDate).toDateString()}</p>
    <p><strong>Expiry:</strong> ${expiry.toDateString()}</p>
    <p><strong>Notes:</strong> ${p.notes || "No notes"}</p>
    <div class="status-badge-container">
      <span class="badge ${badgeClass}">${statusText}</span>
    </div>
  </div>
  <div class="card-buttons">
    <button onclick="editProduct('${p._id}')">Edit</button>
    <button onclick="deleteProduct('${p._id}')">Delete</button>
  </div>
`;

      productsGrid.appendChild(card);
    });
  }

  function updateSmartIndicators(products) {
    const now = new Date();
    const soon = new Date();
    soon.setDate(now.getDate() + 30);

    let valid = 0,
      expired = 0,
      expiringSoon = 0;

    products.forEach((p) => {
      const expiry = new Date(p.expiryDate);
      if (expiry < now) expired++;
      else {
        valid++;
        if (expiry <= soon) expiringSoon++;
      }
    });

    document.getElementById("validCount").textContent = `Valid: ${valid}`;
    document.getElementById("expiredCount").textContent = `Expired: ${expired}`;
    document.getElementById(
      "soonExpiringCount"
    ).textContent = `Expiring Soon: ${expiringSoon}`;
  }

  function fetchAndRenderProducts() {
    fetch("http://localhost:5000/api/products/my-products", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((products) => {
        allProducts = products || [];
        localStorage.setItem("products", JSON.stringify(allProducts));
        renderProducts(allProducts); // render fresh
        updateSmartIndicators(allProducts);
        updateWarrantyChart(allProducts);
      })
      .catch((err) => {
        console.error("Error loading products:", err);
        if (productsGrid)
          productsGrid.innerHTML = "<p>Error loading products.</p>";
      });
  }

  function updateWarrantyChart(products) {
    const valid = products.filter(
      (p) => new Date(p.expiryDate) > new Date()
    ).length;
    const expired = products.length - valid;

    const ctx = document.getElementById("warrantyChart")?.getContext("2d");
    if (!ctx) return;

    if (window.warrantyChart instanceof Chart) window.warrantyChart.destroy();

    window.warrantyChart = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["Valid", "Expired"],
        datasets: [
          {
            data: [valid, expired],
            backgroundColor: ["#00c853", "#d50000"],
            hoverOffset: 8,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: "white",
              font: { size: 14, family: "Arial", weight: "bold" },
            },
          },
        },
      },
    });
  }

  exportBtn?.addEventListener("click", () => {
    const products = JSON.parse(localStorage.getItem("products")) || [];
    if (!products.length) return showToast("info", "No products to export");

    const csvRows = [
      [
        "Product Name",
        "Brand",
        "Purchase Date",
        "Warranty Months",
        "Expiry Date",
      ],
      ...products.map((p) => [
        p.productName,
        p.brand,
        p.purchaseDate,
        p.warrantyMonths,
        p.expiryDate,
      ]),
    ];

    const csvContent = csvRows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "WARRANTRIX.csv";
    a.click();
    URL.revokeObjectURL(url);

    Swal.fire({
      icon: "success",
      title: "Exported Successfully!",
      toast: true,
      position: "top",
      showConfirmButton: false,
      timer: 2000,
      timerProgressBar: true,
    });
  });

  if (productsGrid) fetchAndRenderProducts();

  function checkExpiringSoonProducts() {
    const today = new Date();
    const sevenDaysLater = new Date();
    sevenDaysLater.setDate(today.getDate() + 7);

    const expiringProducts = allProducts.filter((p) => {
      const expiry = new Date(p.expiryDate);
      return expiry > today && expiry <= sevenDaysLater;
    });

    if (expiringProducts.length > 0) {
      let index = 0;

      function showNextNotification() {
        if (index >= expiringProducts.length) return;

        const product = expiringProducts[index];
        const expiry = new Date(product.expiryDate);
        const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

        Swal.fire({
          html: `
          <div style="text-align:center;">
            <img src="${product.imageUrl}" class="popup-product-image" alt="${
            product.productName
          }" />
            <h3 style="margin:6px 0;font-size:16px;font-weight:bold;">
              ${product.productName} expires in ${daysLeft} day${
            daysLeft > 1 ? "s" : ""
          }
            </h3>
            <p style="margin:4px 0;font-size:14px;">Brand: ${product.brand}</p>
            <p style="margin:4px 0;font-size:14px;">Expiry: ${expiry.toDateString()}</p>
          </div>
        `,
          position: "center",
          backdrop: `rgba(0,0,0,0.4)`,
          showConfirmButton: true,
          confirmButtonText: "OK",
          customClass: {
            popup: "small-popup product-card-style",
          },
          showClass: {
            popup: "animate__animated animate__fadeInDown",
          },
          hideClass: {
            popup: "animate__animated animate__fadeOutUp",
          },
        }).then(() => {
          index++;
          showNextNotification();
        });

        setTimeout(() => {
          const overlay = document.querySelector(".swal2-container");
          if (overlay) {
            overlay.style.backdropFilter = "blur(6px)";
          }
        }, 50);
      }

      showNextNotification();
    }
  }

  // Custom CSS
  const style = document.createElement("style");
  style.innerHTML = `
  .swal2-popup.small-popup {
    max-width: 380px !important;
    padding: 20px !important;
    border-radius: 15px !important;
  }
  .swal2-popup.product-card-style {
    background: rgba(255, 255, 255, 0.15) !important;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.25);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    color: white !important;
    text-align: center;
  }
  .popup-product-image {
    width: 85px;
    height: 85px;
    object-fit: contain;
    border-radius: 8px;
    margin-bottom: 8px;
    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
  }
  .swal2-html-container {
    font-size: 14px !important;
    color: white !important;
    margin: 0 !important;
    padding: 0 !important;
  }
  .swal2-confirm {
    background-color: #6a0dad !important;
    color: white !important;
    border: none !important;
    border-radius: 8px !important;
    padding: 6px 14px !important;
    font-weight: bold !important;
  }
  .swal2-confirm:hover {
    background-color: #8a2be2 !important;
  }
`;
  document.head.appendChild(style);

  if (productsGrid) {
    fetchAndRenderProducts();
    setTimeout(checkExpiringSoonProducts, 1000);
  }

});
