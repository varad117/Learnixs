import express from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

const router = express.Router();

// ✅ Middleware: Verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ success: false, message: "No token provided" });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ success: false, message: "Invalid token" });
    req.user = user;
    next();
  });
};

// ✅ POST /api/xp/add — Increase XP when user completes a task/quiz
router.post("/add", authenticateToken, async (req, res) => {
  try {
    const { amount, reason } = req.body;
    const userId = req.user.id;

    if (!amount || isNaN(amount)) {
      return res.status(400).json({ success: false, message: "Invalid XP amount" });
    }

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.xp = (user.xp || 0) + parseInt(amount);
    await user.save();

    return res.json({
      success: true,
      message: `+${amount} XP added successfully`,
      totalXP: user.xp,
      reason: reason || "Task completed",
    });
  } catch (err) {
    console.error("❌ XP Add Error:", err);
    res.status(500).json({ success: false, message: "Failed to add XP" });
  }
});

// ✅ GET /api/xp — Get user's current XP
router.get("/", authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    return res.json({
      success: true,
      xp: user.xp || 0,
    });
  } catch (err) {
    console.error("❌ XP Fetch Error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch XP" });
  }
});

export default router;
