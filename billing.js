// ---------------- CONFIG ----------------
const API_BASE = "https://api.learnixs.com/api"; // backend base URL
const token = localStorage.getItem("token");

// Redirect to login if not authenticated
if (!token) {
  alert("Please log in first.");
  window.location.href = "/login.html";
}

// Helper for API calls
async function apiRequest(endpoint, method = "GET", body = null) {
  try {
    const options = {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    };
    if (body) options.body = JSON.stringify(body);

    const res = await fetch(`${API_BASE}${endpoint}`, options);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error(`❌ ${method} ${endpoint} failed:`, err);
    throw err;
  }
}

// ---------------- PROFILE & SUBSCRIPTION ----------------
async function checkSubscription() {
  const statusEl = document.getElementById("subscription-status");
  if (!statusEl) return;

  statusEl.textContent = "Checking your subscription...";

  try {
    const res = await apiRequest("/profile");
    if (res.success && res.user) {
      const user = res.user;
      const expiry = user.premiumExpiry
        ? new Date(user.premiumExpiry).toLocaleDateString()
        : null;

      if (user.isPremium && expiry) {
        statusEl.innerHTML = `
          ✅ <b>Premium Active</b> (expires on ${expiry})
        `;
      } else {
        statusEl.innerHTML = `
          ⚠️ You are on the <b>Free Plan</b>. <button id="upgrade-btn" class="btn-upgrade">Upgrade Now</button>
        `;
        document
          .getElementById("upgrade-btn")
          .addEventListener("click", createOrder);
      }
    } else {
      statusEl.textContent = "Failed to load subscription info.";
    }
  } catch (err) {
    console.error("Check subscription error:", err);
    statusEl.textContent = "Error fetching profile.";
  }
}

// ---------------- BILLING HISTORY ----------------
async function loadBillingHistory() {
  const container = document.getElementById("billing-history");
  if (!container) return;
  container.innerHTML = "<p>Loading billing history...</p>";

  try {
    const res = await apiRequest("/billing-history");
    if (res.success) {
      const history = res.history;
      if (!history || history.length === 0) {
        container.innerHTML = "<p>No billing records found.</p>";
        return;
      }

      const rows = history
        .map(
          (p) => `
        <tr>
          <td>${p.razorpayPaymentId || "-"}</td>
          <td>₹ ${(p.amount / 100).toFixed(2)}</td>
          <td>${p.planType}</td>
          <td>${p.status}</td>
          <td>${new Date(p.createdAt).toLocaleDateString()}</td>
        </tr>
      `
        )
        .join("");

      container.innerHTML = `
        <table class="billing-table">
          <thead>
            <tr>
              <th>Payment ID</th>
              <th>Amount</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    } else {
      container.innerHTML = "<p>Unable to fetch billing history.</p>";
    }
  } catch (err) {
    console.error("Load history error:", err);
    container.innerHTML = "<p>Error loading billing data.</p>";
  }
}

// ---------------- RAZORPAY PAYMENT ----------------
async function createOrder() {
  try {
    const keyRes = await apiRequest("/get-key");
    const key = keyRes.key;

    // Create order on server
    const orderRes = await apiRequest("/create-order", "POST", {
      amount: 39900,
      planType: "6month",
    });
    if (!orderRes.success) throw new Error("Order creation failed");

    const order = orderRes.order;

    const options = {
      key: key,
      amount: order.amount,
      currency: order.currency,
      name: "Learnixs",
      description: "6-Month Premium Plan",
      order_id: order.id,
      handler: async function (response) {
        try {
          const verifyRes = await apiRequest("/verify-payment", "POST", {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });

          if (verifyRes.success) {
            alert("✅ Payment successful! Premium activated.");
            await checkSubscription();
            await loadBillingHistory();
          } else {
            alert("⚠️ Payment verification failed.");
          }
        } catch (err) {
          console.error("Verify error:", err);
          alert("Verification error.");
        }
      },
      theme: { color: "#4f46e5" },
      modal: {
        ondismiss: function () {
          alert("Payment popup closed.");
        },
      },
    };

    const rzp = new Razorpay(options);
    rzp.open();
  } catch (err) {
    console.error("Payment error:", err);
    alert("Payment failed. Please try again.");
  }
}

// ---------------- INIT ----------------
document.addEventListener("DOMContentLoaded", async () => {
  await checkSubscription();
  await loadBillingHistory();
});
