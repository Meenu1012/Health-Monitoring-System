
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000";

  const [user, setUser] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value,
    });
    setMessage("");
  };

  const loginUser = async (e) => {
    e.preventDefault();

    if (!user.email || !user.password) {
      setMessage("Please enter your email and password.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const res = await fetch(`${API_URL}/api/users/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(user),
      });

      const data = await res.json();

      if (!res.ok || data.message !== "Login successful") {
        throw new Error(data.message || "Invalid email or password.");
      }

      // Check authentication response
      if (!data.token || !data.user) {
        throw new Error("Authentication response is incomplete.");
      }

      // Save JWT token
      localStorage.setItem("token", data.token);

      // Save user details and role
      localStorage.setItem("user", JSON.stringify(data.user));

      setMessage("Login successful! Redirecting...");
      setMessageType("success");

      navigate("/dashboard");

    } catch (error) {
      setMessage(error.message || "Login failed. Please try again.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-brand-icon">+</div>

        <span className="auth-eyebrow">WELCOME BACK</span>
        <h1>Sign in to CarePulse</h1>

        <p className="auth-description">
          Access your patient records and health monitoring dashboard.
        </p>

        <form onSubmit={loginUser}>
          <div className="auth-field">
            <label htmlFor="login-email">Email Address</label>

            <input
              id="login-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={user.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>

            <div className="auth-password-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={user.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="auth-show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {message && (
            <div className={`auth-message ${messageType}`}>
              {message}
            </div>
          )}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>

        <div className="auth-bottom-text">
          Don't have an account?{" "}
          <Link to="/register">Create Account</Link>
        </div>

        <div className="auth-security-note">
          CarePulse · Patient Health Monitoring System
        </div>

      </div>
    </div>
  );
}

export default Login;
