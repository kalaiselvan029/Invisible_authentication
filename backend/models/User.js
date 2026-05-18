const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  password: String,

  behaviorPattern: {
    keyTimings: [Number] // keystroke durations
  }
});

module.exports = mongoose.model("User", UserSchema);
