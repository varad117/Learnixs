// content.js

const backendUrl = "https://api.learnixs.com/api";
const token = localStorage.getItem("token");

// Redirect if not logged in
if (!token) {
  alert("⚠️ Please log in first!");
  window.location.href = "login.html";
}

// ------------------- PREMIUM CHECK -------------------
async function handlePremiumAccess() {
  try {
    const res = await fetch(`${backendUrl}/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) throw new Error("Failed to fetch profile");

    const data = await res.json();
    const now = new Date();
    const expiry = data.premiumExpiry ? new Date(data.premiumExpiry) : null;

    if (data.isPremium && expiry && now <= expiry) {
      // Premium active → unlock features
      startPremiumFeatures();
    } else {
      // Premium inactive or expired
      alert("⚠️ Premium inactive or expired. Please upgrade.");
      window.location.href = "billing.html";
    }
  } catch (err) {
    console.error("Premium check error:", err);
    alert("⚠️ Could not verify premium. Please try again later.");
  }
}

// ------------------- START PREMIUM -------------------
function startPremiumFeatures() {
  console.log("🎉 Premium content unlocked!");
  // Example: attach video listeners or enable features
  const video = document.querySelector("video");
  if (video) {
    video.play().catch(() => {
      console.warn("Video autoplay blocked.");
    });
  }

  // Hide upgrade buttons if any exist
  const upgradeBtn = document.getElementById("upgrade-btn");
  if (upgradeBtn) upgradeBtn.style.display = "none";
}

// ------------------- LISTEN FOR PREMIUM UPDATE -------------------
// This allows billing.html to notify other pages when premium is purchased
window.addEventListener("storage", (event) => {
  if (event.key === "premiumUpdate") {
    handlePremiumAccess();
  }
});

// ------------------- RUN ON PAGE LOAD -------------------
document.addEventListener("DOMContentLoaded", handlePremiumAccess);
