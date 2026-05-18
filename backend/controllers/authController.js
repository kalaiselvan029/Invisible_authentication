const User = require('../models/User');
const bcrypt = require('bcrypt');

// REGISTER
exports.register = async (req, res) => {
  const { username, password } = req.body;
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = new User({ username, passwordHash });
    await user.save();
    res.status(201).json({ message: 'Registered successfully' });
  } catch (err) {
    res.status(400).json({ message: 'User already exists' });
  }
};

// LOGIN + PATTERN VERIFY
exports.login = async (req, res) => {
  const { username, password, currentPattern } = req.body;

  const user = await User.findOne({ username });
  if (!user) return res.status(404).json({ message: 'User not found' });

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) return res.status(401).json({ message: 'Invalid password' });

  // First time → store pattern
  if (!user.interactionPatterns?.keyTimings) {
    user.interactionPatterns = currentPattern;
    await user.save();
    return res.json({ success: true, message: 'Login success (pattern stored)' });
  }

  // Pattern comparison
  const stored = user.interactionPatterns.keyTimings;
  const current = currentPattern.keyTimings;

  let sum = 0;
  for (let i = 0; i < Math.min(stored.length, current.length); i++) {
    sum += Math.pow(stored[i] - current[i], 2);
  }

  const distance = Math.sqrt(sum);
  const threshold = 200;

  if (distance < threshold) {
    res.json({ success: true, message: 'Login success' });
  } else {
    res.json({ success: false, message: 'Behavior mismatch detected' });
  }
};
