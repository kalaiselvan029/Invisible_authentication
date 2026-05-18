const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

/* =========================
   REGISTER API
========================= */
router.post("/register", async (req, res) => {
  try {
    const { username, password, pattern } = req.body;

    if (!username || !password || !pattern?.keyTimings) {
      return res.status(400).json({ message: "Invalid input" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      username,
      password: hashedPassword,
      behaviorPattern: {
        keyTimings: pattern.keyTimings
      }
    });

    await user.save();

    res.json({ message: "User registered & behavior stored" });
  } catch (err) {
    res.status(400).json({ message: "User already exists" });
  }
});

/* =========================
   LOGIN API (FIXED)
========================= */
router.post("/login", async (req, res) => {
  try {
    const { username, password, currentPattern } = req.body;

    const user = await User.findOne({ username });
    if (!user)
      return res.status(404).json({ message: "User not found" });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword)
      return res.status(401).json({ message: "Wrong password" });

    const stored = user.behaviorPattern.keyTimings;
    const current = currentPattern?.keyTimings || [];

    // ✅ FIX 1: Minimum keystroke check
    if (stored.length < 5 || current.length < 5) {
      return res.json({
        message: "Login successful (behavior data insufficient)"
      });
    }

    const minLength = Math.min(stored.length, current.length);

    let totalDiff = 0;
    let totalStored = 0;

    for (let i = 0; i < minLength; i++) {
      totalDiff += Math.abs(stored[i] - current[i]);
      totalStored += stored[i];
    }

    // ✅ FIX 2: Normalized similarity score
    const similarityScore = (totalDiff / totalStored) * 100;

    // ✅ FIX 3: Realistic threshold
    if (similarityScore > 40) {
      return res.status(403).json({
        message: "Behavior mismatch detected (Intruder)"
      });
    }

    res.json({
      message: "Login successful (Behavior matched)"
    });

  } 
  catch (err) {
  console.error("REGISTER ERROR:", err.message);
  res.status(400).json({ message: err.message });
}

});

router.post("/register", async (req, res) => {
  console.log("REGISTER API HIT");
  console.log(req.body);

});



module.exports = router;
