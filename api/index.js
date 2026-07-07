const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
  origin: "*", // প্রোডাকশনে আপনার Next.js এর ডোমেইন ইউআরএল দিতে পারেন
  methods: ["POST", "GET"]
}));

// MongoDB Atlas Connection
const MONGO_URI = process.env.MONGODB_URI;
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((err) => console.error("MongoDB Connection Error:", err));

// Result Schema & Model
const resultSchema = new mongoose.Schema({
  studentName: { type: String, required: true },
  studentRoll: { type: String, required: true },
  score: { type: Number, required: true },
  totalMarks: { type: Number, default: 20 },
  submittedAt: { type: Date, default: Date.now }
});

const Result = mongoose.model("QuizResult", resultSchema);

// Routes
app.get("/", (req, res) => {
  res.send("Quiz Server is running...");
});

// রেজাল্ট সেভ করার API
app.post("/api/save-result", async (req, res) => {
  try {
    const { studentName, studentRoll, score } = req.body;

    if (!studentName || !studentRoll || score === undefined) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const newResult = new Result({ studentName, studentRoll, score });
    await newResult.save();

    res.status(201).json({ success: true, message: "Result saved successfully!", data: newResult });
  } catch (error) {
    console.error("Error saving result:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// সার্ভার লিসেন (স্থানীয়ভাবে চালানোর জন্য)
const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;