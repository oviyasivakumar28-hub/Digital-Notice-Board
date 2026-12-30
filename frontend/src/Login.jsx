
import { useState } from "react";

const API = "http://localhost:5000/api";

function Login({ onLogin }) {
  const [role, setRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const endpoint = isRegister
        ? "/auth/register"
        : "/auth/login";

      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(
          isRegister
            ? { name, email, password }
            : { email, password }
        )
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Request failed");
      }

      if (isRegister) {
        setMessage("Student registration successful! Please login.");
        setIsRegister(false);
        setName("");
        setPassword("");
        return;
      }

      if (result.user.role !== role) {
        throw new Error("Please select the correct login role.");
      }

      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));

      onLogin(result.user);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Digital Notice Board</h1>
        <p>College Announcement Management System</p>

        <h2>
          {isRegister ? "Student Registration" : "Welcome Login"}
        </h2>

        {!isRegister && (
          <div className="role-buttons">
            <button
              type="button"
              onClick={() => setRole("admin")}
              style={{
                background: role === "admin" ? "#353b85" : "#aaa"
              }}
            >
              Admin
            </button>

            <button
              type="button"
              onClick={() => setRole("student")}
              style={{
                background: role === "student" ? "#353b85" : "#aaa"
              }}
            >
              Student
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label>Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
              />
            </>
          )}

          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
            minLength={6}
          />

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isRegister
              ? "Register"
              : "Login"}
          </button>
        </form>

        {message && <p className="message">{message}</p>}

        <button
          type="button"
          onClick={() => {
            setIsRegister(!isRegister);
            setMessage("");
          }}
        >
          {isRegister
            ? "Back to Login"
            : "New Student? Register Here"}
        </button>
      </div>
    </div>
  );
}

export default Login;
