// server.js
import dotenv from "dotenv";
dotenv.config();

import mysql from "mysql2/promise";
import express from "express";
import crypto from "crypto";
import Razorpay from "razorpay";
import { Sequelize, DataTypes } from "sequelize";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import cors from "cors";
import nodemailer from "nodemailer";
import { fileURLToPath } from "url";
import path from "path";
import OpenAI from "openai";
import cron from "node-cron";
import { Op } from "sequelize";
import multer from "multer";
import fs from "fs";
import xpRoutes from "./routes/xpRoutes.js"; // adjust path if needed
import Timetable from "./models/Timetable.js";
import * as cheerio from "cheerio";


// --- your models / config (make sure these files export correctly) ---
import sequelize from "./config/db.js";         // your configured Sequelize instance
import User from "./models/User.js";           // already present
import "./models/Test.js";                     // defines Test model & association
import "./models/TestResult.js";               // defines TestResult model & association
import UserXp from "./models/UserXp.js";       // xp model
import testRoutes from "./routes/testRoutes.js";      // optional extra routes

// Import models explicitly (so we can use them below)
import Test from "./models/Test.js";
import TestResult from "./models/TestResult.js";
import studyRouter from "./routes/study.js";


const uploadDir = path.join(process.cwd(), "uploads/profile");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, uniqueName);
  },
});



const app = express();
const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const upload = multer({ dest: "uploads/" });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const $ = cheerio.load("<table><tr><td>Math</td></tr></table>");
console.log($("td").text()); // outputs: Math



sequelize.sync({ alter: true }) // force: false keeps data, alter updates schema
  .then(() => console.log("✅ Database synced"))
  .catch(err => console.error("❌ Sync error:", err));

const db = await mysql.createConnection({
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
});


export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: Missing token" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // now you know which user sent the request
    next(); // continue to the route
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized: Invalid token" });
  }
};


const OtpVerification = sequelize.define("OtpVerification", {
  email: { type: DataTypes.STRING, allowNull: false },
  otp: { type: DataTypes.STRING(6), allowNull: false },
  expires_at: { type: DataTypes.DATE, allowNull: false },
  verified: { type: DataTypes.BOOLEAN, defaultValue: false },
});

// ---------------- OTP GENERATOR ----------------
const otpStore = {};
function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ---------------- EMAIL CONFIG ----------------
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendMail(to, subject, text) {
  try {
    await transporter.sendMail({
      from: `"Learnixs" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
    });
    console.log("✅ Email sent successfully");
    return true;
  } catch (err) {
    console.error("❌ Email failed:", err);
    return false;
  }
}

app.set("trust proxy", 1);
const PORT = process.env.PORT || 3000;



console.log("✅ Learnixs backend starting...");


// CORS setup (fixing for correct origins)

app.use("/uploads/profile", express.static(path.join(process.cwd(), "uploads/profile")));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// 3. Security & logging
app.use(helmet());
app.use(morgan("combined"));
app.use(cookieParser());

app.use("/", testRoutes);

// 4. Routes
app.use("/api", router);
app.use("/api/xp", xpRoutes);
app.use("/api", studyRouter);
// ---------------- STATIC FRONTEND ----------------
// Serve all static files (like xp.html) from /var/www/learnixs.com/public
const STATIC_PATH = path.join(__dirname, "v.v", "public");

app.use(express.static(STATIC_PATH));


app.get("/", (req, res) => {
  // Ensure index.html is in the 'v.v/public' directory
  res.sendFile(path.join(STATIC_PATH, "index.html"));
});


// XP Event
const XpEvent = sequelize.define("XpEvent", {
  id: { type: DataTypes.STRING, primaryKey: true },
  userId: { type: DataTypes.STRING(36), allowNull: false },
  eventType: { type: DataTypes.STRING, allowNull: false },
  xpDelta: { type: DataTypes.BIGINT, allowNull: false },
  metadata: { type: DataTypes.JSON },
  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { timestamps: false, freezeTableName: true });

// Achievement definitions
const AchievementDef = sequelize.define("AchievementDef", {
  id: { type: DataTypes.STRING, primaryKey: true },
  title: DataTypes.STRING,
  description: DataTypes.STRING,
  xpReward: { type: DataTypes.BIGINT, defaultValue: 0 },
}, { freezeTableName: true });

// User achievements
const UserAchievement = sequelize.define("UserAchievement", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  userId: { type: DataTypes.STRING(36), allowNull: false },
  achievementId: { type: DataTypes.STRING, allowNull: false },
}, { timestamps: true, freezeTableName: true });

// Payments
const Payment = sequelize.define("Payment", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  email: DataTypes.STRING,
  amount: DataTypes.INTEGER,
  status: DataTypes.STRING,
  razorpayOrderId: DataTypes.STRING,
  razorpayPaymentId: DataTypes.STRING,
  planType: DataTypes.STRING,
}, { freezeTableName: true });

// Study Q&A cache
const StudyQA = sequelize.define("StudyQA", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  question: { type: DataTypes.TEXT, allowNull: false, unique: true },
  answer: { type: DataTypes.TEXT, allowNull: false },
  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { freezeTableName: true, updatedAt: false });

// Use the official CORS middleware before any body parsing or routes


// User <-> XP
User.hasOne(UserXp, { foreignKey: "userId" });
UserXp.belongsTo(User, { foreignKey: "userId", targetKey: "id" });

// User <-> XP Event
User.hasMany(XpEvent, { foreignKey: "userId" });
XpEvent.belongsTo(User, { foreignKey: "userId", targetKey: "id" });

// User <-> Achievements
User.hasMany(UserAchievement, { foreignKey: "userId" });
UserAchievement.belongsTo(User, { foreignKey: "userId", targetKey: "id" });

// User <-> Payments
User.hasMany(Payment, { foreignKey: "userId", sourceKey: "id" });
Payment.belongsTo(User, { foreignKey: "userId", targetKey: "id" });


User.hasMany(Timetable, { foreignKey: "userId", sourceKey: "id" });
Timetable.belongsTo(User, { foreignKey: "userId", targetKey: "id" });
// ---------------- AUTH MIDDLEWARE ----------------
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader)
    return res.status(401).json({ success: false, message: "No token provided" });
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(403).json({ success: false, message: "Invalid token" });
  }
};

// ---------------- XP HELPERS ----------------
function computeLevelFromXp(xp) {
  return Math.floor((1 + Math.sqrt(1 + 4 * xp / 100)) / 2);
}
function xpToNextLevel(xp) {
  const level = computeLevelFromXp(xp);
  const nextReq = 100 * (level + 1) * level;
  return Math.max(0, nextReq - xp);
}

// ---------------- ROUTER ----------------


router.get("/", (req, res) => res.send("✅ Learnixs API is live!"));

// -------- AUTH --------
// In registration route (auth.js)
router.post("/register", async (req, res) => {
  try {
    const { email, password, full_name, userClass, board } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing)
      return res.status(409).json({ success: false, message: "User already exists" });

    const hash = await bcrypt.hash(password, 10);
    const created = await User.create({
  email,
  password: hash,
  full_name: full_name || null,
  class: userClass || null,
  board: board || null,
});

    await UserXp.create({ userId: created.id });

    const token = jwt.sign({ id: created.id, email }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ success: true, message: "Signup successful", token });

} catch (err) {
  console.error("❌ REGISTER ERROR:", err);
  res.status(500).json({
    success: false,
    message: err.message || "Signup failed",
    error: err // optional for more context
  });
}

});



router.post("/login", async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    const user = await User.findOne({ where: { email } });
    if (!user) return res.json({ success: false, message: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.json({ success: false, message: "Wrong password" });

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ success: true, message: "Login successful", token });
  } catch (err) {
    console.error("❌ Login error:", err);
    res.status(500).json({ success: false, message: "Login failed" });
  }
});



router.post("/send-otp", async (req, res) => {
  try {
    const { email } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

    // Insert or update OTP in MySQL
    await db.execute(
      `INSERT INTO otps (email, otp, expires_at, verified)
       VALUES (?, ?, ?, FALSE)
       ON DUPLICATE KEY UPDATE otp = VALUES(otp), expires_at = VALUES(expires_at), verified = FALSE`,
      [email, otp, expiresAt]
    );

    const success = await sendMail(
      email,
      "Your Learnixs OTP Code",
      `Your OTP is ${otp}. Valid for 5 minutes.`
    );

    if (!success)
      return res.status(500).json({ success: false, message: "Failed to send email" });

    res.json({ success: true, message: "OTP sent successfully" });
  } catch (err) {
    console.error("❌ Send OTP error:", err);
    res.status(500).json({ success: false, message: "Failed to send email" });
  }
});


router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    const [rows] = await db.execute(
      "SELECT * FROM otps WHERE email = ? AND otp = ? AND expires_at > NOW()",
      [email, otp]
    );

    if (rows.length === 0)
      return res.status(400).json({ success: false, message: "Invalid or expired OTP" });

    await db.execute("UPDATE otps SET verified = TRUE WHERE email = ?", [email]);

    res.json({ success: true, message: "OTP verified successfully" });
  } catch (err) {
    console.error("❌ Verify OTP error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

app.post("/api/generate-timetable", async (req, res) => {
  try {
    const { className, board, subjects, dailyHours, userEmail } = req.body;

    if (!className || !board || !subjects || !dailyHours) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // ✅ Smarter context prompt
    const prompt = `
You are Learnixs Study Planner AI — a professional academic assistant that creates structured study plans
based on real school syllabuses (CBSE, ICSE, State, etc.) for classes 1–12.

📘 Student Info:
- Class: ${className}
- Board: ${board}
- Subjects: ${subjects.join(", ")}
- Daily Study Hours: ${dailyHours}

🎯 Objective:
Generate a **7-day weekly study timetable** using *authentic board textbook chapters*.
Each subject and chapter must be realistic and aligned with ${board} ${className} official syllabus (for example: NCERT for CBSE).

🧩 Output Rules:
1. Top section — 2 motivational lines encouraging the student.
2. Then, a clean <table> with headers:
   | Subject | Chapter / Topic | Recommended Time (hours) | Goal for This Week |
3. Recommended Time must be distributed based on ${dailyHours} × 7 hours total.
4. Each chapter should be short and practical (e.g., “Numerical on Force”, “Reading comprehension from ‘The Fun They Had’”).
5. Focus on **exam-weightage** and **concept building**.
6. After the table, add a <p> section with 2–3 concise, personalized study tips.
7. Return **pure HTML only** (no markdown, no code blocks).

Example:
🌟 *“Dream big — your discipline builds your destiny!”*
✨ *This week’s goal: progress, not perfection.*

<table>
<tr><th>Subject</th><th>Chapter / Topic</th><th>Recommended Time (hours)</th><th>Goal for This Week</th></tr>
<tr><td>Mathematics</td><td>Linear Equations in Two Variables</td><td>6</td><td>Practice graph-based questions</td></tr>
<tr><td>Science</td><td>Force and Laws of Motion</td><td>5</td><td>Revise formulas and examples</td></tr>
</table>

<p>💡 Advice: Focus on one weak area daily. Revise before sleeping. Keep consistency!</p>

🧠 Now generate a **realistic, motivating** weekly timetable using actual textbook topics.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1", // 🔥 Latest and more syllabus-aware
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_completion_tokens: 3000,
    });

    const html = completion.choices[0].message.content;

    // ✅ Optional: Save automatically in DB using user email if provided
    if (userEmail) {
      const [user] = await db.query("SELECT id FROM Users WHERE email = ?", [userEmail]);
      if (user && user.id) {
        await db.query(
          "INSERT INTO Timetable (userId, timetableHtml) VALUES (?, ?)",
          [user.id, html]
        );
      }
    }

    res.json({ html });

  } catch (err) {
    console.error("❌ Timetable generation error:", err);
    res.status(500).json({ error: "Failed to generate timetable" });
  }
});

router.post('/save-timetable', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: "No token" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(payload.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const timetable = await Timetable.create({
      userId: user.id,
      timetableHtml: req.body.timetableHtml
    });

    return res.json({ success: true, data: timetable });
  } catch (err) {
    console.error("❌ Error saving timetable:", err);
    return res.status(500).json({ success: false, message: "Failed to save timetable" });
  }
});

app.get("/api/get-timetable", async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ error: "Email is required" });

    // ✅ Join Timetable with Users table using userId
    const [result] = await db.query(
      `SELECT t.timetableHtml 
       FROM Timetable t
       JOIN Users u ON t.userId = u.id
       WHERE u.email = ?`,
      [email]
    );

    if (!result || result.length === 0) {
      return res.status(404).json({ error: "No timetable found for this email" });
    }

    res.json({
      success: true,
      email,
      timetable: result[0].timetableHtml
    });

  } catch (err) {
    console.error("❌ /api/get-timetable error:", err);
    res.status(500).json({ error: "Internal server error", details: err.message });
  }
});



router.post("/api/generate", express.json(), async (req, res) => {
  try {
    const { topic, className, board } = req.body;
    const userId = req.user.id;

    if (!topic) return res.status(400).json({ error: "Topic is required" });

    // ✅ Check DB first
    const [rows] = await db.query(
      "SELECT * FROM study_sessions WHERE user_id=? AND topic=? AND class=? AND board=?",
      [userId, topic, className, board]
    );
    if (rows.length) {
      return res.json({
        success: true,
        explanation: rows[0].explanation,
        questions: JSON.parse(rows[0].questions_json || "[]"),
        answers: JSON.parse(rows[0].answers_json || "[]")
      });
    }

    const prompt = `
You are an AI teacher for Class ${className}, ${board} Board.
Explain the topic "${topic}" simply.
Generate 5 practice questions (MCQ/Short/Numerical) and answers.
Return JSON: { "explanation":"...", "questions":[{"question":"...","type":"..."}], "answers":["..."] }
`;

    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3
      })
    });

    const openaiData = await openaiRes.json();
    const message = openaiData.choices?.[0]?.message?.content || "{}";
    let parsed;
    try { parsed = JSON.parse(message); } catch { parsed = { explanation: message, questions: [], answers: [] }; }

    // Store in DB
    await db.query(
      "INSERT INTO study_sessions (user_id, topic, class, board, explanation, questions_json, answers_json) VALUES (?,?,?,?,?,?,?)",
      [userId, topic, className, board, parsed.explanation, JSON.stringify(parsed.questions), JSON.stringify(parsed.answers)]
    );

    res.json({
      success: true,
      explanation: parsed.explanation,
      questions: parsed.questions,
      answers: parsed.answers
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error", details: err.message });
  }
});


router.post("/api/study-session", async (req, res) => {
  try {
    const { className, board, timetableHtml } = req.body;
    const userId = req.user.id; // from auth middleware

    if (!className || !board || !timetableHtml)
      return res.status(400).json({ success: false, error: "Missing data" });

    const $ = cheerio.load(timetableHtml);
    const topicsSet = new Set();

    $("td, th").each((_, cell) => {
      const text = $(cell).text().trim();
      if (text && text.length > 1 && !text.match(/^(Day|Time|Subject)$/i))
        topicsSet.add(text);
    });

    const topics = Array.from(topicsSet).slice(0, 5);
    if (topics.length === 0)
      return res.status(400).json({ success: false, error: "No topics found" });

    // ✅ Check DB for existing content
    const stored = [];
    for (const topic of topics) {
      const [rows] = await db.query(
        "SELECT * FROM study_sessions WHERE user_id=? AND topic=? AND class=? AND board=?",
        [userId, topic, className, board]
      );
      if (rows.length) stored.push(rows[0]);
    }

    if (stored.length === topics.length)
      return res.json({ success: true, topics, aiContent: stored.map(s => s.explanation).join("<br>") });

    // 🧾 Call OpenAI for missing topics
    const missingTopics = topics.filter(t => !stored.some(s => s.topic === t));
    const prompt = `
You are a helpful study tutor for Class ${className} (${board} board).
Explain clearly in short paragraphs using <br>:
- ${missingTopics.join("\n- ")}
`;

    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3
      })
    });

    const data = await openaiRes.json();
    const aiContentRaw = data.choices?.[0]?.message?.content || "No explanation.";
    const aiContent = aiContentRaw.replace(/\n/g, "<br>");

    // Store in DB
    for (const topic of missingTopics) {
      await db.query(
        "INSERT INTO study_sessions (user_id, topic, class, board, explanation) VALUES (?, ?, ?, ?, ?)",
        [userId, topic, className, board, aiContent]
      );
    }

    res.json({ success: true, topics, aiContent });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Internal error", details: err.message });
  }
});


app.post("/api/check-answer", upload.single("image"), async (req, res) => {
  const { className, board } = req.body;
  const imagePath = req.file?.path;

  if (!imagePath) return res.status(400).json({ error: "No image uploaded" });

  try {
    // OCR
    const ocrResult = await tesseract.recognize(imagePath, "eng");
    const studentAnswer = ocrResult.data.text?.trim();

    if (!studentAnswer) {
      fs.unlinkSync(imagePath);
      return res.status(400).json({ error: "OCR failed. No text found." });
    }

    // Build prompt
    const prompt = `
You are an AI teacher evaluating a student's handwritten answer.
The student belongs to Class ${className}, ${board} Board.

Student's answer:
${studentAnswer}

Task:
1. Identify conceptual or calculation mistakes.
2. Write gentle feedback.
3. Provide correct step-by-step solution.
4. Include related formulas.
5. Short line on topic's importance.

Return as JSON:
{
  "feedback": "...",
  "correctSolution": "...",
  "formula": "...",
  "importance": "..."
}
`;

    // Call OpenAI
    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3
      })
    });

    if (!openaiRes.ok) {
      const errText = await openaiRes.text();
      console.error("OpenAI Chat error:", errText);
      return res.status(500).json({ error: "OpenAI error", details: errText });
    }

    const openaiData = await openaiRes.json();
    const message = openaiData.choices?.[0]?.message?.content || "{}";

    let parsed;
    try { parsed = JSON.parse(message); } catch { parsed = { feedback: message, correctSolution: "-", formula: "-", importance: "-" }; }

    res.json({
      success: true,
      feedback: parsed.feedback || "No feedback provided.",
      correctSolution: parsed.correctSolution || "Not provided.",
      formula: parsed.formula || "—",
      importance: parsed.importance || "Useful for exam preparation."
    });

  } catch (err) {
    console.error("/api/check-answer error:", err);
    res.status(500).json({ error: "Internal server error", details: err.message });
  } finally {
    if (imagePath && fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
  }
});

// --------------------
// Generate Weekly Test
// --------------------
app.post("/api/weekly-test", async (req, res) => {
  try {
    const { className, board, subjects, dailyTopics } = req.body;

    if (!className || !board || !subjects || !dailyTopics) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const prompt = `
You are a smart study test generator AI.
Class: ${className}, Board: ${board}
Subjects: ${subjects.join(", ")}
Daily completed topics: ${dailyTopics.join(", ")}

Generate a 50-question weekly test:
1. 40% from solved topics (15 Easy, 15 Medium, 10 Hard)
2. 30% related questions (15 Easy, 10 Medium, 5 Hard)
3. 30% reference questions (20 Hard, 5 Medium, 5 Easy)
4. Include Subject, Chapter, Question, Difficulty (Easy/Medium/Hard)
5. Importance ONLY for Reference questions
6. Questions must come from class textbooks and NCERT/board sources
7. Focus on real exam-important questions
8. Output ONLY HTML table (<table>, <thead>, <tbody>, <tr>, <td>)

Return a single HTML table with all 50 questions.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_completion_tokens: 3000
    });

    const html = completion.choices[0].message.content;
    res.json({ html });

  } catch (err) {
    console.error("❌ Weekly test error:", err);
    res.status(500).json({ error: "Failed to generate weekly test" });
  }
});

// ---------------- AI STUDY + IMAGE ROUTES ----------------

// ---------------- AI STUDY + IMAGE ROUTES ----------------

// 📘 Study Q&A + text mode (GPT-5)
app.post("/api/ask", async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || query.trim() === "") {
      return res.status(400).json({ error: "No question provided." });
    }

    const text = query.toLowerCase();

    // 🚫 1. Block unsafe content
    const unsafeKeywords = [
      "nsfw","nude","sex","porn","drugs","weapon","kill","murder",
      "violence","suicide","crime","terror","hack","scam","bomb",
      "hate","abuse","racist","illegal","adult"
    ];
    if (unsafeKeywords.some(w => text.includes(w))) {
      return res.json({ answer: "⚠️ Unsafe or non-educational query blocked." });
    }

    // 🚫 2. Block entertainment content
    const disallowed = ["song","lyrics","joke","love","story","movie","rap","funny","game"];
    if (disallowed.some(w => text.includes(w))) {
      return res.json({ answer: "⚠️ Only study-related questions are supported." });
    }

    // ✅ 3. Check cache
    const existingQA = await StudyQA.findOne({
      where: sequelize.where(
        sequelize.fn("LOWER", sequelize.col("question")),
        text
      ),
    });
    if (existingQA) {
      console.log("📚 Cached answer used");
      return res.json({ answer: existingQA.answer });
    }

    // ⚙️ 4. Mode detection
    let systemPrompt = `You are Learnixs Study Tutor. Explain educational concepts clearly and safely using concise bullet points. Focus only on academic topics.`;
    let maxTokens = 300;

    if (text.includes("video")) systemPrompt += "\nDescribe how a short educational video (15 sec) would explain this concept.";
    if (text.includes("image") || text.includes("diagram")) systemPrompt += "\nDescribe what an educational image or diagram should contain.";
    if (text.includes("audio")) systemPrompt += "\nExplain this concept as if teaching verbally in simple words.";

    // 🤖 5. Generate with GPT-5
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_completion_tokens: 200,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: query },
      ],
    });

    const aiAnswer = completion.choices[0]?.message?.content?.trim();
    if (!aiAnswer) return res.json({ answer: "Sorry, I couldn’t generate an answer." });

    // 💾 6. Cache result
    await StudyQA.create({ question: text, answer: aiAnswer });
    console.log("✅ Stored new GPT-5 Q&A");

    res.json({ answer: aiAnswer });
  } catch (err) {
    console.error("❌ /api/ask error:", err);
    res.status(500).json({ error: "Something went wrong while processing your request." });
  }
});


// 🎨 Educational Image Generator (DALL·E 3)
app.post("/api/image", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || prompt.trim() === "") {
      return res.status(400).json({ error: "No prompt provided." });
    }

    const unsafe = [
      "nsfw","nude","sex","porn","weapon","kill","murder","blood","violence",
      "terror","bomb","hate","racist","drugs","crime"
    ];
    const lower = prompt.toLowerCase();
    if (unsafe.some(w => lower.includes(w))) {
      return res.json({ error: "⚠️ Unsafe or non-educational image prompt blocked." });
    }

    const result = await openai.images.generate({
      model: "gpt-image-1", // DALL·E 3
      prompt: `Educational diagram: ${prompt}`,
      size: "1024x1024",
      n: 1,
    });

    const imageUrl = result.data[0].url;
    res.json({ imageUrl });
  } catch (err) {
    console.error("❌ /api/image error:", err);
    res.status(500).json({ error: "Failed to generate image." });
  }
});


// 💾 Download generated image
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));
app.get("/api/image/download", async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: "No image URL provided." });

    const response = await fetch(url);
    const buffer = await response.arrayBuffer();
    const filename = `learnix_image_${Date.now()}.png`;
    const filePath = path.join("/tmp", filename);

    fs.writeFileSync(filePath, Buffer.from(buffer));

    res.download(filePath, filename, (err) => {
      if (err) console.error("❌ Download error:", err);
      fs.unlinkSync(filePath); // cleanup
    });
  } catch (err) {
    console.error("❌ /api/image/download error:", err);
    res.status(500).json({ error: "Failed to download image." });
  }
});





router.post("/api/save-result", async (req, res) => {
  try {
    const { userId, testType, className, subject, chapter, score, total, cancelled } = req.body;

    const test = await Test.create({
      userId,
      testType,
      className,
      subject,
      chapter,
      numQuestions: total,
    });

    const percentage = (score / total) * 100;
    const xpEarned = cancelled ? 0 : Math.round(percentage);

    await TestResult.create({
      userId,
      testId: test.id,
      score,
      total,
      percentage,
      xpEarned,
      isCancelled: cancelled,
    });

    // Optional XP update
    if (!cancelled) {
      const user = await User.findByPk(userId);
      if (user) {
        const userXp = await user.getUserXp();
        if (userXp) {
          userXp.xp += xpEarned;
          await userXp.save();
        }
      }
    }

    res.json({ success: true, xpEarned });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get("/api/get-results/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const results = await TestResult.findAll({
      where: { userId },
      include: [{ model: Test }],
      order: [["createdAt", "DESC"]],
    });
    res.json(results);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;


app.get("/api/xp", verifyToken, async (req, res) => {
  try {
    const xpData = await UserXp.findOne({ where: { userId: req.user.id } });

    if (!xpData) {
      return res.json({ success: true, xp: 0, level: 0 });
    }

    res.json({ 
      success: true, 
      xp: Number(xpData.xp), 
      level: xpData.level 
    });
  } catch (err) {
    console.error("XP fetch error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch XP" });
  }
});


// -------- XP --------
app.post("/api/xp/award", verifyToken, async (req, res) => {
  const { eventId: clientEventId, eventType = "generic", baseXp = 0, metadata = {} } = req.body;
  const eventId = clientEventId || `srv_${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
  const finalXp = Math.max(0, Math.round(Number(baseXp)));

  const t = await sequelize.transaction();
  try {
    const existing = await XpEvent.findByPk(eventId, { transaction: t, lock: t.LOCK.UPDATE });
    if (existing) {
      await t.commit();
      return res.json({ success: true, alreadyProcessed: true, xpDelta: Number(existing.xpDelta) });
    }

    await XpEvent.create({ id: eventId, userId: req.user.id, eventType, xpDelta: finalXp, metadata }, { transaction: t });

    let userXpRow = await UserXp.findOne({ where: { userId: req.user.id }, transaction: t, lock: t.LOCK.UPDATE });

    if (!userXpRow) {
      userXpRow = await UserXp.create({
        userId: req.user.id,
        xp: finalXp,
        level: computeLevelFromXp(finalXp),
        lastXpAt: new Date(),
      }, { transaction: t });
    } else {
      const newXp = BigInt(userXpRow.xp) + BigInt(finalXp);
      const newLevel = computeLevelFromXp(Number(newXp));
      userXpRow.xp = String(newXp);
      userXpRow.level = newLevel;
      userXpRow.lastXpAt = new Date();
      await userXpRow.save({ transaction: t });
    }

    await t.commit();
    res.json({ success: true, alreadyProcessed: false, xpDelta: finalXp, newXp: Number(userXpRow.xp), newLevel: userXpRow.level });
  } catch (err) {
    await t.rollback();
    console.error("Award XP error:", err);
    res.status(500).json({ success: false, message: "Awarding XP failed" });
  }
});


// In your routes file (e.g., routes/auth.js)
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);  // Assuming `req.user.id` is set correctly from JWT token
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        isPremium: user.isPremium,
        premiumExpiry: user.premiumExpiry,
        class: user.class,      // assuming class exists
        board: user.board       // assuming board exists
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Profile fetch failed" });
  }
});



// Fetch leaderboard, optionally filtered by class and board
app.get("/api/xp/leaderboard", verifyToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["class", "board"],
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const userClass = user.class || null;
    const userBoard = user.board || null;

    const leaderboard = await UserXp.findAll({
      include: [
        {
          model: User,
          attributes: ["full_name", "email", "class", "board"],
          required: true,
          where: {
            ...(userClass ? { class: userClass } : {}),
            ...(userBoard ? { board: userBoard } : {}),
          },
        },
      ],
      order: [["xp", "DESC"]],
      limit: 100,
    });

    const formatted = leaderboard.map((entry, index) => ({
      rank: index + 1,
      name: entry.User.full_name || entry.User.email.split("@")[0],
      email: entry.User.email,
      class: entry.User.class,
      board: entry.User.board,
      xp: Number(entry.xp),
      level: entry.level,
    }));

    res.json({ success: true, leaderboard: formatted });
  } catch (error) {
    console.error("🔥 Full /api/xp/leaderboard error:", error);  // <-- log full error
    res.status(500).json({ success: false, message: "Failed to load leaderboard", error: error.message });
  }
});


// Assuming file upload middleware (multer)
app.post("/api/profile/upload", upload.single("profile"), async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "No token provided" });

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findOne({ where: { id: decoded.id } });
    if (!user) return res.status(404).json({ error: "User not found" });

    // Save file URL in DB
    user.profileImg = `/uploads/profile/${req.file.filename}`;
    await user.save();

    res.json({ success: true, profileImg: user.profileImg });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ General file upload route for LearnFlow AI Assistant
app.post("/api/upload", upload.single("profile"), async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "No token provided" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Save uploaded file path
    user.profileImg = `/uploads/profile/${req.file.filename}`;
    await user.save();

    res.json({
      success: true,
      message: "File uploaded successfully!",
      fileUrl: `${req.protocol}://${req.get("host")}/uploads/profile/${req.file.filename}`,
    });
  } catch (err) {
    console.error("❌ Upload Error:", err);
    res.status(500).json({ error: "Upload failed" });
  }
});


// -------- PROFILE --------
app.get("/api/profile", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "No token provided" });

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userEmail = decoded.email;

    // Fetch the user from DB
    const user = await User.findOne({
      where: { email: userEmail },
      attributes: ["email", "name", "full_name", "class", "board", "isPremium", "premiumExpiry"]
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    // Check premium expiry
    if (user.isPremium && user.premiumExpiry && new Date() > user.premiumExpiry) {
      user.isPremium = false;
      await user.save();
    }

    res.json({
      email: user.email,
      name: user.name || user.full_name || '',
      class: user.class || '',
      board: user.board || '',
      isPremium: !!user.isPremium,
        profileImg: user.profileImg || null,
      premiumExpiry: user.premiumExpiry ? user.premiumExpiry.toISOString() : null
    });

  } catch (err) {
    console.error("Profile fetch error:", err); // <-- real error will appear here
    res.status(500).json({ error: "Internal server error" });
  }
});

// -------- BILLING --------
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});
// -------- BILLING HISTORY --------
router.get("/billing-history", verifyToken, async (req, res) => {
    try {
        const history = await Payment.findAll({
            where: { email: req.user.email },
            order: [['createdAt', 'DESC']],
            attributes: ['amount', 'status', 'planType', 'createdAt']
        });
        res.json({ success: true, history });
    } catch (err) {
        console.error("Billing history error:", err);
        res.status(500).json({ success: false, message: "Failed to fetch history" });
    }
});

router.get("/get-key", (req, res) => res.json({ key: process.env.RAZORPAY_KEY_ID }));

router.post("/create-order", verifyToken, async (req, res) => {
  try {
    const amountPaise = Number(req.body.amount) || 39900;
    const planType = req.body.planType || "6month";
    const order = await razorpay.orders.create({ amount: amountPaise, currency: "INR", receipt: `order_${Date.now()}` });
    await Payment.create({ email: req.user.email, amount: amountPaise, status: "created", razorpayOrderId: order.id, planType });
    res.json({ success: true, order });
  } catch (err) {
    console.error("❌ Order creation failed:", err);
    res.status(500).json({ success: false, message: "Order creation failed" });
  }
});


User.hasMany(Payment, { foreignKey: "userId", sourceKey: "id" });
Payment.belongsTo(User, { foreignKey: "userId", targetKey: "id" });


router.post("/verify-payment", verifyToken, async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      className,
      boardName,
    } = req.body;

    // 1️⃣ Verify Razorpay signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      await Payment.update(
        { status: "failed" },
        { where: { razorpayOrderId: razorpay_order_id }, transaction: t }
      );
      await t.commit();
      return res.status(400).json({ success: false, message: "❌ Signature mismatch" });
    }

    // 2️⃣ Find payment record
    const payment = await Payment.findOne({
      where: { razorpayOrderId: razorpay_order_id, email: req.user.email },
      transaction: t,
    });
    if (!payment) {
      await t.rollback();
      return res.status(404).json({ success: false, message: "Payment record not found" });
    }

    // 3️⃣ Update payment success
    payment.status = "success";
    payment.razorpayPaymentId = razorpay_payment_id;
    await payment.save({ transaction: t });

    // 4️⃣ Upgrade user to premium
    const user = await User.findOne({ where: { email: req.user.email }, transaction: t });
    if (user) {
      user.isPremium = true;
      user.premiumExpiry = new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000); // 6 months
      if (className) user.class = className;
      if (boardName) user.board = boardName;
      await user.save({ transaction: t });
    }

    await t.commit();
    res.json({ success: true, message: "Payment verified and premium activated!" });
  } catch (err) {
    await t.rollback();
    console.error("❌ /verify-payment error:", err);
    res.status(500).json({ success: false, message: "Payment verification failed" });
  }
});


// ---------------- BILLING INFO ROUTE ----------------
// ---------------- BILLING INFO ROUTE ----------------
app.get("/api/billing/info", verifyToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["email", "isPremium", "premiumExpiry", "subscription_active"],
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      email: user.email,
      isPremium: !!user.isPremium,
      premiumExpiry: user.premiumExpiry,
      subscription_active: !!user.subscription_active,
    });
  } catch (err) {
    console.error("Billing info error:", err);
    res.status(500).json({ success: false, message: "Failed to load billing info" });
  }
});



router.post("/user/status", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    return res.json({
      success: true,
      subscription_active: user.subscription_active,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Error checking status" });
  }
});



// -------- Attach router --------
app.use("/api", router);

// -------- Global error handler --------
app.use((err, req, res, next) => {
  console.error("❌ Unexpected error:", err);
  res.status(500).json({ success: false, message: "Internal server error" });
});

// ---------------- START SERVER ----------------
(async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected successfully");

   await sequelize.sync();
    console.log("✅ All tables ready");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📂 Serving static from ${STATIC_PATH}`);
    });
  } catch (err) {
    console.error("❌ Database connection failed:", err);
  }
})();

cron.schedule("0 * * * *", async () => {
  try {
    console.log("Checking for expired premium subscriptions...");

    const now = new Date();

    const [updated] = await User.update(
      { isPremium: false },
      {
        where: {
          isPremium: true,
          premiumExpiry: { [Op.lt]: now } // Expired
        }
      }
    );

    console.log(`Premium update completed. ${updated} users updated.`);
  } catch (err) {
    console.error("Error updating expired premiums:", err);
  }
});
