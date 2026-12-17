
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Register.css";

function Register() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const API_URL = (
    process.env.REACT_APP_API_URL || "http://localhost:5000"
  ).replace(/\/+$/, "");

  const handleChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value,
    });

    setMessage("");
  };

  const registerUser = async (e) => {
    e.preventDefault();

    if (!user.name.trim() || !user.email.trim() || !user.password) {
      setMessage("Please fill in all fields.");
      setMessageType("error");
      return;
    }

    if (user.password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/users/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: user.name.trim(),
            email: user.email.trim(),
            password: user.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Registration failed."
        );
      }

      setMessage(data.message || "Registration successful!");
      setMessageType("success");

      setUser({
        name: "",
        email: "",
        password: "",
      });

    } catch (error) {
      console.error("Registration Error:", error);
      setMessage(error.message || "Registration failed. Please try again.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">

        <div className="register-brand-icon">+</div>

        <span className="register-eyebrow">
          JOIN CAREPULSE
        </span>

        <h1>Create Your Account</h1>

        <p className="register-description">
          Get started with smarter patient management
          and health monitoring.
        </p>

        <form onSubmit={registerUser}>

          <div className="register-field">
            <label htmlFor="register-name">Full Name</label>

            <input
              id="register-name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={user.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <div className="register-field">
            <label htmlFor="register-email">Email Address</label>

            <input
              id="register-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={user.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="register-field">
            <label htmlFor="register-password">Password</label>

            <div className="register-password-wrapper">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                value={user.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength="6"
                required
              />

              <button
                type="button"
                className="register-show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {message && (
            <div className={`register-message ${messageType}`}>
              {message}
            </div>
          )}

          <button
            type="submit"
            className="register-submit-btn"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account →"}
          </button>

        </form>

        <div className="register-bottom-text">
          Already have an account?{" "}
          <Link to="/login">Sign In</Link>
        </div>

        <div className="register-security-note">
          CarePulse · Patient Health Monitoring System
        </div>

      </div>
    </div>
  );
}

export default Register;
