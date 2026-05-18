const User = require("../models/User");

module.exports = async function login(req, res) {
  const { email, password, behaviorPattern } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // 🔐 Password check (simplified)
  if (password !== user.password) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const stored = user.behaviorPattern?.keyTimings || [];
  const current = behaviorPattern?.keyTimings || [];

  // 🟡 First time or insufficient data
  if (stored.length < 5 || current.length < 5) {
    user.behaviorPattern = behaviorPattern;
    await user.save();

    return res.json({
      message: "Login successful (Behavior baseline created)"
    });
  }

  const minLen = Math.min(stored.length, current.length);

  let deviationSum = 0;

  for (let i = 0; i < minLen; i++) {
    const diff = Math.abs(stored[i] - current[i]);
    const avg = (stored[i] + current[i]) / 2;
    deviationSum += (diff / avg);
  }

  const deviationScore = (deviationSum / minLen) * 100;

  // 🎯 Thresholds
  if (deviationScore > 60) {
    return res.status(403).json({
      message: "Behavior mismatch detected (Intruder)",
      score: deviationScore.toFixed(2)
    });
  }

  // ✅ Behavior matched → adaptive update
  user.behaviorPattern.keyTimings =
    stored.map((v, i) =>
      current[i] ? Math.round((v + current[i]) / 2) : v
    );

  await user.save();

  return res.json({
    message: "Login successful (Behavior matched)",
    score: deviationScore.toFixed(2)
  });
};
