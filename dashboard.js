let xp = parseInt(localStorage.getItem("xp")) || 0;
const username = localStorage.getItem("userName") || "You";
const xpCount = document.getElementById("xpCount");
const levelBox = document.getElementById("levelBox");
const leaderboardList = document.getElementById("leaderboardList");
const classSelect = document.getElementById("classSelect");
const popup = document.getElementById("popup");

xpCount.textContent = xp;

xpCount.addEventListener("click", () => {
  if (xp < 50) popup.style.display = "flex";
});

function closePopup() { popup.style.display = "none"; }

// === Level 1–10 ===
function updateLevel(xp) {
  const level = Math.min(Math.floor(xp / 200) + 1, 10);
  levelBox.textContent = `Level ${level}`;
}

// === Fetch leaderboard ===
classSelect.addEventListener("change", async () => {
  const selectedClass = classSelect.value;
  if (!selectedClass) return;

  if (xp < 50) {
    popup.style.display = "flex";
    return;
  }

  try {
   const API_BASE = "https://learnixs.com/api";
const res = await fetch(`${API_BASE}/get_xp_data.php?class=${encodeURIComponent(selectedClass)}`);

    const data = await res.json();
    leaderboardList.innerHTML = "";

    data.forEach((user, i) => {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${i + 1}. ${user.username}</strong> <span>${user.xp} XP</span>`;
      leaderboardList.appendChild(li);
    });
  } catch (err) {
    console.error("Error loading leaderboard:", err);
  }
});

updateLevel(xp);
