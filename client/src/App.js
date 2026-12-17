
import React from "react";
import "./App.css";

import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
} from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AddPatient from "./pages/AddPatient";
import Patients from "./pages/Patients";
import HealthForm from "./pages/HealthForm";
import HealthRecords from "./pages/HealthRecords";
import Reports from "./pages/Reports";
import HealthChart from "./pages/HealthChart";
import EHR from "./pages/EHR";
import ClinicalNotes from "./pages/ClinicalNotes";
import Billing from "./pages/Billing";
import Appointments from "./pages/Appointments";
import AdminUsers from "./pages/AdminUsers";

function AppContent() {
  const token = localStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const role = user?.role || "patient";

  const isAdmin = role === "admin";

  const isStaff = [
    "admin",
    "doctor",
    "nurse",
    "receptionist",
  ].includes(role);

  return (
    <div className="app-layout">
      <header className="main-header">
        <div className="brand">
          <div className="brand-logo">+</div>
          <div>
            <h2>CarePulse</h2>
            <span>HEALTH MONITORING</span>
          </div>
        </div>

        <nav className="main-nav">
          <NavLink to="/" end>
            Home
          </NavLink>

          {token && (
            <>
              <NavLink to="/dashboard">
                Dashboard
              </NavLink>

              {isStaff && (
                <>
                  <NavLink to="/patients">
                    Patients
                  </NavLink>

                  <NavLink to="/healthform">
                    Add Health Record
                  </NavLink>

                  <NavLink to="/health-records">
                    Health Records
                  </NavLink>

                  <NavLink to="/ehr">
                    EHR Management
                  </NavLink>

                  <NavLink to="/clinical-notes">
                    Clinical Notes
                  </NavLink>

                  <NavLink to="/billing">
                    Billing
                  </NavLink>

                  <NavLink to="/appointments">
                    Appointments
                  </NavLink>
                </>
              )}

              {isAdmin && (
                <NavLink to="/admin-users">
                  Admin Users
                </NavLink>
              )}

              <NavLink to="/reports">
                Reports
              </NavLink>

              <NavLink to="/healthchart">
                Analytics
              </NavLink>
            </>
          )}
        </nav>

        <div className="header-actions">
          {!token ? (
            <>
              <NavLink to="/login" className="login-link">
                Login
              </NavLink>

              <NavLink to="/register" className="register-btn">
                Get Started
              </NavLink>
            </>
          ) : (
            <span className="login-link">
              {user?.name || "User"}
            </span>
          )}
        </div>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/addpatient" element={<AddPatient />} />
          <Route path="/patients" element={<Patients />} />

          <Route path="/healthform" element={<HealthForm />} />
          <Route
            path="/health-records"
            element={<HealthRecords />}
          />

          <Route path="/reports" element={<Reports />} />
          <Route path="/healthchart" element={<HealthChart />} />
          <Route path="/ehr" element={<EHR />} />

          <Route
            path="/clinical-notes"
            element={<ClinicalNotes />}
          />

          <Route
            path="/billing"
            element={<Billing />}
          />

          <Route
            path="/appointments"
            element={<Appointments />}
          />

          <Route
            path="/admin-users"
            element={<AdminUsers />}
          />
        </Routes>
      </main>

      <footer className="app-footer">
        CarePulse · Health Monitoring System
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
