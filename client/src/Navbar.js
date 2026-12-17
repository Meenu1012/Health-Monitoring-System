
import React from "react";
import { Link } from "react-router-dom";

function Navbar() {
  const token = localStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const role = user?.role || "patient";

  const isStaff = ["admin", "doctor", "nurse", "receptionist"].includes(role);

  const linkStyle = {
    color: "white",
    margin: "10px",
    textDecoration: "none",
    display: "inline-block",
  };

  return (
    <nav style={{
      backgroundColor: "#0d6efd",
      padding: "15px",
      textAlign: "center",
    }}>
      <Link to="/" style={linkStyle}>Home</Link>

      {!token && (
        <>
          <Link to="/login" style={linkStyle}>Login</Link>
          <Link to="/register" style={linkStyle}>Register</Link>
        </>
      )}

      {token && (
        <>
          <Link to="/dashboard" style={linkStyle}>Dashboard</Link>

          {isStaff && (
            <>
              <Link to="/addpatient" style={linkStyle}>Add Patient</Link>
              <Link to="/healthform" style={linkStyle}>Health Form</Link>
            </>
          )}

          <Link to="/reports" style={linkStyle}>Reports</Link>
        </>
      )}
    </nav>
  );
}

export default Navbar;
