import { useState } from "react";
import axios from "axios";
import "./Auth.css";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // 🔹 Behavior pattern states
  const [keyTimings, setKeyTimings] = useState([]);
  const [lastKeyTime, setLastKeyTime] = useState(null);

  // 🔹 Capture typing behavior
  const handleKeyDown = () => {
    const now = Date.now();

    if (lastKeyTime) {
      setKeyTimings((prev) => [...prev, now - lastKeyTime]);
    }

    setLastKeyTime(now);
  };

  // 🔹 REGISTER API
  const handleRegister = async () => {
    if (!username || !password) {
      alert("Fill all fields");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/auth/register", {
        username,
        password,
        pattern: {
          keyTimings
        }
      });

      alert("Registered successfully");
      setUsername("");
      setPassword("");
      setKeyTimings([]);
    } catch (err) {
      alert("User already exists or server error");
    } 
   

  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Create Account</h2>

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={handleKeyDown}   // 👈 IMPORTANT
        />

        <button onClick={handleRegister}>Register</button>

        <p>
          Already have an account? <a href="/login">Login</a>
        </p>
      </div>
    </div>
  );
}
