
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [healthData, setHealthData] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [currentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const role = currentUser?.role || "patient";
  const name = currentUser?.name || "there";

  const isStaff = [
    "admin",
    "doctor",
    "nurse",
    "receptionist",
  ].includes(role);

  const isDoctor = role === "doctor";
  const isAdmin = role === "admin";

  const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000";

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const requests = [
        fetch(`${API_URL}/api/patients`, { headers }),
        fetch(`${API_URL}/api/health`, { headers }),
        fetch(`${API_URL}/api/appointments`, { headers }),
      ];

      if (isAdmin) {
        requests.push(
          fetch(`${API_URL}/api/users`, { headers })
        );
      }

      const responses = await Promise.all(requests);

      const [patientRes, healthRes, appointmentRes, usersRes] =
        responses;

      if (responses.some((response) => response.status === 401)) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      const data = await Promise.all(
        responses.map(async (response) => {
          const contentType =
            response.headers.get("content-type") || "";

          if (!contentType.includes("application/json")) {
            throw new Error(
              "Unexpected API response. Check your server."
            );
          }

          return response.json();
        })
      );

      if (responses.some((response) => !response.ok)) {
        throw new Error("Unable to load dashboard data.");
      }

      const [patientData, healthRecords, appointmentData, userData] =
        data;

      setPatients(
        Array.isArray(patientData)
          ? patientData
          : patientData.patients || []
      );

      const records = Array.isArray(healthRecords)
        ? healthRecords
        : healthRecords.healthRecords || [];

      setHealthData(
        records.sort(
          (a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        )
      );

      setAppointments(
        Array.isArray(appointmentData)
          ? appointmentData
          : appointmentData.appointments || []
      );

      if (isAdmin && usersRes) {
        setUsers(
          Array.isArray(userData)
            ? userData
            : userData.users || []
        );
      }
    } catch (err) {
      console.error("Dashboard error:", err);
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [API_URL, navigate, isAdmin]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const latestHealth = healthData[0] || null;

  const totalDoctors = users.filter(
    (user) => user.role === "doctor"
  ).length;

  const totalNurses = users.filter(
    (user) => user.role === "nurse"
  ).length;

  const totalAdmins = users.filter(
    (user) => user.role === "admin"
  ).length;

  const totalUsers = users.length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todaysAppointments = appointments.filter((item) => {
    const date = new Date(item.appointmentDate);

    return (
      date >= today &&
      date < tomorrow &&
      item.status === "Scheduled"
    );
  });

  const upcomingAppointments = appointments
    .filter((item) => {
      return (
        new Date(item.appointmentDate) >= today &&
        item.status === "Scheduled"
      );
    })
    .sort(
      (a, b) =>
        new Date(a.appointmentDate) -
        new Date(b.appointmentDate)
    );

  const completedAppointments = appointments.filter(
    (item) => item.status === "Completed"
  );

  const alerts = [];

  if (latestHealth) {
    if (Number(latestHealth.heartRate) > 100) {
      alerts.push("Heart rate is above 100 bpm.");
    }

    if (Number(latestHealth.temperature) >= 38) {
      alerts.push("Temperature is 38°C or higher.");
    }

    const bp = String(
      latestHealth.bloodPressure || ""
    ).match(/^(\d+)\s*\/\s*(\d+)$/);

    if (bp && (Number(bp[1]) >= 140 || Number(bp[2]) >= 90)) {
      alerts.push("Blood pressure is 140/90 mmHg or higher.");
    }

    if (Number(latestHealth.bloodSugar) >= 200) {
      alerts.push("Blood sugar is 200 mg/dL or higher.");
    }
  }

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const cards = [
    {
      title: "Total Patients",
      value: patients.length,
      icon: "👥",
      color: "teal",
      note: "Registered patients",
      link: "/patients",
    },
    {
      title: "Health Records",
      value: healthData.length,
      icon: "📋",
      color: "blue",
      note: "Recorded readings",
      link: "/health-records",
    },
    {
      title: "Appointments",
      value: appointments.length,
      icon: "📅",
      color: "purple",
      note: "All appointments",
      link: "/appointments",
    },
    {
      title: "Heart Rate",
      value: latestHealth
        ? `${latestHealth.heartRate} bpm`
        : "N/A",
      icon: "♥",
      color: "pink",
      note: "Latest measurement",
      link: "/healthchart",
    },
    {
      title: "Blood Sugar",
      value: latestHealth
        ? `${latestHealth.bloodSugar} mg/dL`
        : "N/A",
      icon: "🩸",
      color: "orange",
      note: "Latest measurement",
      link: "/healthchart",
    },
    {
      title: "Temperature",
      value: latestHealth
        ? `${latestHealth.temperature} °C`
        : "N/A",
      icon: "🌡️",
      color: "purple",
      note: "Latest measurement",
      link: "/healthchart",
    },
  ];

  const staffCards = [
    {
      title: "Total Users",
      value: totalUsers,
      icon: "👥",
      color: "teal",
      note: "All registered users",
      link: "/admin-users",
    },
    {
      title: "Total Doctors",
      value: totalDoctors,
      icon: "👨‍⚕️",
      color: "blue",
      note: "Registered doctors",
      link: "/admin-users",
    },
    {
      title: "Total Nurses",
      value: totalNurses,
      icon: "👩‍⚕️",
      color: "pink",
      note: "Registered nurses",
      link: "/admin-users",
    },
    {
      title: "Total Admins",
      value: totalAdmins,
      icon: "🛡️",
      color: "purple",
      note: "System administrators",
      link: "/admin-users",
    },
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">
            {isAdmin ? "ADMINISTRATION OVERVIEW" :
              isDoctor ? "DOCTOR OVERVIEW" : "OVERVIEW"}
          </span>

          <h1>
            {isAdmin ? "Admin Dashboard" :
              isDoctor ? "Doctor Dashboard" : "Dashboard"}
          </h1>

          <p>
            Welcome back, {name}! Here's your healthcare overview.
          </p>
        </div>

        <div className="dashboard-heading-actions">
          <button
            type="button"
            className="dashboard-refresh-btn"
            onClick={() => loadDashboard(true)}
            disabled={loading || refreshing}
          >
            {refreshing ? "Refreshing..." : "↻ Refresh"}
          </button>

          {isStaff && (
            <Link to="/addpatient" className="primary-action">
              + Add New Patient
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="dashboard-message">
          Loading dashboard...
        </div>
      ) : error ? (
        <div className="dashboard-error">
          {error}
          <button
            type="button"
            className="dashboard-retry-btn"
            onClick={() => loadDashboard(true)}
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {isAdmin && (
            <section style={{ marginBottom: "25px" }}>
              <div className="quick-heading">
                <h2>Staff & User Statistics</h2>
                <p>Overview of registered system users</p>
              </div>

              <div className="stats-grid">
                {staffCards.map((card) => (
                  <Link
                    to={card.link}
                    className="stat-card"
                    key={card.title}
                    style={{ textDecoration: "none" }}
                  >
                    <div className={`stat-icon ${card.color}`}>
                      {card.icon}
                    </div>

                    <p className="stat-title">{card.title}</p>
                    <h2>{card.value}</h2>
                    <span className="stat-note">{card.note}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <div className="stats-grid">
            {cards.map((card) => (
              <Link
                to={card.link}
                className="stat-card"
                key={card.title}
                style={{ textDecoration: "none" }}
              >
                <div className={`stat-icon ${card.color}`}>
                  {card.icon}
                </div>

                <p className="stat-title">{card.title}</p>
                <h2>{card.value}</h2>
                <span className="stat-note">{card.note}</span>
              </Link>
            ))}
          </div>

          <section
            className="dashboard-panel"
            style={{ marginBottom: "25px" }}
          >
            <div className="panel-heading">
              <div>
                <h2>Appointment Overview</h2>
                <p>Monitor consultation activity</p>
              </div>
              <span className="panel-icon">🩺</span>
            </div>

            <div style={appointmentStats}>
              <div style={appointmentStatCard}>
                <h2>{todaysAppointments.length}</h2>
                <p>Today's Appointments</p>
              </div>

              <div style={appointmentStatCard}>
                <h2>{upcomingAppointments.length}</h2>
                <p>Upcoming Appointments</p>
              </div>

              <div style={appointmentStatCard}>
                <h2>{completedAppointments.length}</h2>
                <p>Completed Appointments</p>
              </div>
            </div>

            <h3>Upcoming Consultations</h3>

            {upcomingAppointments.length === 0 ? (
              <p className="empty-message">
                No upcoming appointments.
              </p>
            ) : (
              upcomingAppointments.slice(0, 5).map((item) => (
                <div key={item._id} style={appointmentRow}>
                  <div>
                    <strong>
                      {item.patient?.name || "Patient"}
                    </strong>

                    <p>
                      {new Date(
                        item.appointmentDate
                      ).toLocaleDateString("en-IN")}{" "}
                      · {item.appointmentTime}
                    </p>

                    <small>
                      Doctor: {item.doctor?.name || "Not assigned"}
                    </small>
                    <br />
                    <small>{item.reason}</small>
                  </div>

                  <span style={scheduledBadge}>
                    {item.status}
                  </span>
                </div>
              ))
            )}

            <Link
              to="/appointments"
              className="primary-action"
              style={{
                display: "inline-block",
                marginTop: "18px",
              }}
            >
              Manage Appointments →
            </Link>
          </section>

          <div className="dashboard-columns">
            <section className="dashboard-panel latest-panel">
              <div className="panel-heading">
                <div>
                  <h2>Latest Health Record</h2>
                  <p>Most recently submitted reading</p>
                </div>
                <span className="panel-icon">🩺</span>
              </div>

              {latestHealth ? (
                <>
                  <div className="record-date">
                    <span>📅</span>
                    {latestHealth.createdAt
                      ? new Date(
                          latestHealth.createdAt
                        ).toLocaleString("en-IN")
                      : "Date unavailable"}
                  </div>

                  <p>
                    Patient: <strong>
                      {latestHealth.patient?.name || "Patient Not Linked"}
                    </strong>
                  </p>

                  <div className="latest-values">
                    <div>
                      <span>Blood Pressure</span>
                      <strong>{latestHealth.bloodPressure}</strong>
                    </div>

                    <div>
                      <span>Heart Rate</span>
                      <strong>{latestHealth.heartRate} bpm</strong>
                    </div>

                    <div>
                      <span>Blood Sugar</span>
                      <strong>{latestHealth.bloodSugar} mg/dL</strong>
                    </div>

                    <div>
                      <span>Temperature</span>
                      <strong>{latestHealth.temperature} °C</strong>
                    </div>

                    <div>
                      <span>Weight</span>
                      <strong>{latestHealth.weight} kg</strong>
                    </div>

                    <div>
                      <span>Height</span>
                      <strong>{latestHealth.height} cm</strong>
                    </div>
                  </div>
                </>
              ) : (
                <p className="empty-message">
                  No health records available yet.
                </p>
              )}
            </section>

            <section
              className={`dashboard-panel alert-panel ${
                alerts.length > 0 ? "has-alerts" : ""
              }`}
            >
              <div className="panel-heading">
                <div>
                  <h2>Health Alert Summary</h2>
                  <p>Latest reading screening</p>
                </div>

                <span className="panel-icon">
                  {alerts.length > 0 ? "⚠️" : "✓"}
                </span>
              </div>

              {!latestHealth ? (
                <p className="empty-message">
                  No readings available to check.
                </p>
              ) : alerts.length > 0 ? (
                <>
                  <div className="alert-count">
                    {alerts.length} warning(s) to review
                  </div>

                  {alerts.map((alert, index) => (
                    <div className="alert-item" key={index}>
                      ⚠️ {alert}
                    </div>
                  ))}
                </>
              ) : (
                <div className="healthy-message">
                  <span>✓</span>
                  <div>
                    <strong>No configured warnings</strong>
                    <p>
                      No configured warning thresholds were triggered.
                    </p>
                  </div>
                </div>
              )}

              <p className="alert-disclaimer">
                Screening alerts are not medical diagnoses.
              </p>
            </section>
          </div>

          <section className="quick-actions-section">
            <div className="quick-heading">
              <h2>Quick Actions</h2>
              <p>Manage your healthcare activities</p>
            </div>

            <div className="quick-actions-grid">
              {isStaff && (
                <>
                  <Link to="/addpatient" className="quick-action">
                    <span>👤</span>
                    <div>
                      <strong>Add Patient</strong>
                      <small>Register a new patient</small>
                    </div>
                    <b>→</b>
                  </Link>

                  <Link to="/healthform" className="quick-action">
                    <span>🩺</span>
                    <div>
                      <strong>Add Health Record</strong>
                      <small>Save patient readings</small>
                    </div>
                    <b>→</b>
                  </Link>
                </>
              )}

              {isAdmin && (
                <Link to="/admin-users" className="quick-action">
                  <span>👥</span>
                  <div>
                    <strong>Manage Users</strong>
                    <small>Manage staff roles and accounts</small>
                  </div>
                  <b>→</b>
                </Link>
              )}

              <Link to="/patients" className="quick-action">
                <span>👥</span>
                <div>
                  <strong>Manage Patients</strong>
                  <small>View registered patients</small>
                </div>
                <b>→</b>
              </Link>

              <Link to="/health-records" className="quick-action">
                <span>📋</span>
                <div>
                  <strong>Health Records</strong>
                  <small>Review patient readings</small>
                </div>
                <b>→</b>
              </Link>

              <Link to="/appointments" className="quick-action">
                <span>📅</span>
                <div>
                  <strong>Appointments</strong>
                  <small>View consultation schedule</small>
                </div>
                <b>→</b>
              </Link>

              <Link to="/reports" className="quick-action">
                <span>📄</span>
                <div>
                  <strong>View Reports</strong>
                  <small>Review patient records</small>
                </div>
                <b>→</b>
              </Link>

              <Link to="/healthchart" className="quick-action">
                <span>📈</span>
                <div>
                  <strong>Health Analytics</strong>
                  <small>Explore health charts</small>
                </div>
                <b>→</b>
              </Link>
            </div>
          </section>
        </>
      )}

      <div className="dashboard-bottom">
        <span>CarePulse Healthcare System</span>
        <button onClick={logout}>Logout ↗</button>
      </div>
    </div>
  );
}

const appointmentStats = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
  gap: "15px",
  margin: "20px 0",
};

const appointmentStatCard = {
  background: "#f0fdfa",
  padding: "18px",
  borderRadius: "10px",
  textAlign: "center",
};

const appointmentRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "12px",
  padding: "15px 0",
  borderBottom: "1px solid #e5eeee",
};

const scheduledBadge = {
  background: "#e0f2fe",
  color: "#0369a1",
  padding: "6px 12px",
  borderRadius: "20px",
  fontSize: "12px",
  fontWeight: "bold",
};

export default Dashboard;
