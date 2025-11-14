import express from "express";
import Test from "../models/Test.js";
import TestResult from "../models/TestResult.js";
import OpenAI from "openai";

const router = express.Router();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ✅ Generate Test
router.post("/api/generate-test", async (req, res) => {
  try {
    const { className, subject, chapter, medium, difficulty, numQuestions } = req.body;

    const prompt = `
    Generate ${numQuestions} multiple choice questions for ${className} ${subject} chapter "${chapter}" in ${medium}.
    Difficulty: ${difficulty}.
    Format the output as JSON:
    [
      {"q": "question text", "options": ["A) ...", "B) ...", "C) ...", "D) ..."], "correct": "A", "explanation": "Reason"}
    ]
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const text = response.choices[0].message.content;
    const questions = JSON.parse(text);

    // save test to db
    const newTest = await Test.create({
      className,
      subject,
      chapter,
      medium,
      difficulty,
      questions,
    });

    res.json({ success: true, questions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate test" });
  }
});

// ✅ Save Test Result
router.post("/api/save-result", async (req, res) => {
  try {
    const { userId, testType, score, total } = req.body;

    const result = await TestResult.create({
      userId,
      testType,
      score,
      total,
    });

    res.json({ success: true, result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save result" });
  }
});

// ✅ Get Results
router.get("/api/get-results/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const results = await TestResult.findAll({
      where: { userId },
      order: [["createdAt", "DESC"]],
    });

    res.json({ success: true, results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch results" });
  }
});

export default router;
