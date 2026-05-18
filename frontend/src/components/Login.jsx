import { useState } from "react";
import axios from "axios";
import "./Auth.css";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Behavior states
  const [keyTimings, setKeyTimings] = useState([]);
  const [lastKeyTime, setLastKeyTime] = useState(null);

  // Capture typing behavior
  const handleKeyDown = () => {
    const now = Date.now();

    if (lastKeyTime) {
      setKeyTimings((prev) => [...prev, now - lastKeyTime]);
    }
    setLastKeyTime(now);
  };

  const handleLogin = async () => {
    if (!username || !password) {
      alert("Fill all fields");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          username,
          password,
          currentPattern: {
            keyTimings
          }
        }
      );

      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Login</h2>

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
          onKeyDown={handleKeyDown}
        />

        <button onClick={handleLogin}>Login</button>

        <p>
          Don’t have an account? <a href="/register">Register</a>
        </p>
      </div>
    </div>
  );
}
