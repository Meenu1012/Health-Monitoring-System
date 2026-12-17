
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./Reports.css";

function Reports() {
  const navigate = useNavigate();

  const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000";

  const token = localStorage.getItem("token");

  let currentUser = {};
  try {
    currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    currentUser = {};
  }

  const role = currentUser.role || "patient";
  const canEdit = ["admin", "doctor", "nurse"].includes(role);
  const canDelete = role === "admin";

  const [patients, setPatients] = useState([]);
  const [healthData, setHealthData] = useState([]);
  const [editPatient, setEditPatient] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [message, setMessage] = useState("");

  const authHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const handleUnauthorized = useCallback((status) => {
    if (status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
      return true;
    }
    return false;
  }, [navigate]);

  const loadPatients = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/patients`, {
        headers: authHeaders(),
      });

      if (handleUnauthorized(res.status)) return;

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load patients");
      }

      setPatients(
        Array.isArray(data) ? data : data.patients || []
      );
    } catch (error) {
      setMessage(error.message);
    }
  }, [API_URL, handleUnauthorized]);

  const loadHealthData = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/health`, {
        headers: authHeaders(),
      });

      if (handleUnauthorized(res.status)) return;

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load health data");
      }

      setHealthData(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message);
    }
  }, [API_URL, handleUnauthorized]);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    loadPatients();
    loadHealthData();
  }, [token, navigate, loadPatients, loadHealthData]);

  const updatePatient = async (e) => {
    e.preventDefault();

    if (!canEdit) {
      setMessage("You do not have permission to edit patients.");
      return;
    }

    try {
      const res = await fetch(
        `${API_URL}/api/patients/update/${editPatient._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
          },
          body: JSON.stringify({
            name: editPatient.name,
            age: Number(editPatient.age),
            gender: editPatient.gender,
            disease: editPatient.disease,
            phone: editPatient.phone,
          }),
        }
      );

      if (handleUnauthorized(res.status)) return;

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Update failed");
      }

      setMessage("Patient details updated successfully!");
      setEditPatient(null);
      loadPatients();
      loadHealthData();
    } catch (error) {
      setMessage("Error updating patient: " + error.message);
    }
  };

  const deletePatient = async (id) => {
    if (!canDelete) {
      setMessage("Only Admin users can delete patients.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this patient?")) {
      return;
    }

    try {
      const res = await fetch(
        `${API_URL}/api/patients/delete/${id}`,
        {
          method: "DELETE",
          headers: authHeaders(),
        }
      );

      if (handleUnauthorized(res.status)) return;

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setMessage("Patient deleted successfully!");

      if (selectedPatient === id) {
        setSelectedPatient("all");
      }

      loadPatients();
      loadHealthData();
    } catch (error) {
      setMessage("Error deleting patient: " + error.message);
    }
  };

  const handleEditChange = (e) => {
    setEditPatient({
      ...editPatient,
      [e.target.name]: e.target.value,
    });
  };

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "Not available";

  const formatTime = (date) =>
    date ? new Date(date).toLocaleTimeString("en-IN") : "Not available";

  const filteredPatients = patients.filter((patient) =>
    `${patient.name} ${patient.disease} ${patient.phone}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const filteredHealthData =
    selectedPatient === "all"
      ? healthData
      : healthData.filter(
          (health) => health.patient?._id === selectedPatient
        );

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <span className="reports-eyebrow">CARE MANAGEMENT</span>
          <h1>Reports & Records</h1>
          <p>Manage patient information and review health history.</p>
        </div>
        <div className="reports-heading-icon">◤</div>
      </div>

      {message && (
        <div className="reports-message">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      <div className="reports-stats">
        <div className="report-stat-card">
          <div className="report-stat-icon teal">♙</div>
          <div>
            <p>Total Patients</p>
            <h2>{patients.length}</h2>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon blue">◤</div>
          <div>
            <p>Health Records</p>
            <h2>{healthData.length}</h2>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon purple">♡</div>
          <div>
            <p>Selected Records</p>
            <h2>{filteredHealthData.length}</h2>
          </div>
        </div>
      </div>

      {editPatient && (
        <div className="report-edit-card">
          <div className="report-section-heading">
            <div>
              <h2>Edit Patient Details</h2>
              <p>Update the patient's registered information.</p>
            </div>
            <button
              className="report-close-btn"
              onClick={() => setEditPatient(null)}
            >
              ×
            </button>
          </div>

          <form onSubmit={updatePatient}>
            <div className="report-edit-grid">
              <input
                type="text"
                name="name"
                placeholder="Patient Name"
                value={editPatient.name || ""}
                onChange={handleEditChange}
                required
              />

              <input
                type="number"
                name="age"
                placeholder="Age"
                value={editPatient.age || ""}
                onChange={handleEditChange}
                required
                min="1"
              />

              <select
                name="gender"
                value={editPatient.gender || ""}
                onChange={handleEditChange}
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              <input
                type="text"
                name="disease"
                placeholder="Medical Condition"
                value={editPatient.disease || ""}
                onChange={handleEditChange}
                required
              />

              <input
                type="text"
                name="phone"
                placeholder="Phone Number"
                value={editPatient.phone || ""}
                onChange={handleEditChange}
                required
              />
            </div>

            <div className="report-edit-actions">
              <button
                type="button"
                className="report-cancel-btn"
                onClick={() => setEditPatient(null)}
              >
                Cancel
              </button>

              <button type="submit" className="report-update-btn">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      <section className="report-section">
        <div className="report-section-heading">
          <div>
            <h2>Patient Details</h2>
            <p>View, search and manage registered patients.</p>
          </div>
          <span className="report-count">
            {patients.length} Patients
          </span>
        </div>

        <div className="report-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search by patient name, condition or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="report-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Condition</th>
                <th>Phone</th>
                {(canEdit || canDelete) && <th>Actions</th>}
              </tr>
            </thead>

            <tbody>
              {filteredPatients.map((patient) => (
                <tr key={patient._id}>
                  <td>
                    <div className="report-patient-name">
                      <span className="report-avatar">
                        {patient.name?.charAt(0).toUpperCase()}
                      </span>
                      <strong>{patient.name}</strong>
                    </div>
                  </td>

                  <td>{patient.age}</td>
                  <td>{patient.gender}</td>

                  <td>
                    <span className="report-condition">
                      {patient.disease}
                    </span>
                  </td>

                  <td>{patient.phone}</td>

                  {(canEdit || canDelete) && (
                    <td>
                      <div className="report-actions">
                        {canEdit && (
                          <button
                            className="report-edit-btn"
                            onClick={() =>
                              setEditPatient({ ...patient })
                            }
                          >
                            Edit
                          </button>
                        )}

                        {canDelete && (
                          <button
                            className="report-delete-btn"
                            onClick={() => deletePatient(patient._id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}

              {filteredPatients.length === 0 && (
                <tr>
                  <td
                    colSpan={canEdit || canDelete ? "6" : "5"}
                    className="report-empty"
                  >
                    No matching patients found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="report-section health-record-section">
        <div className="report-section-heading">
          <div>
            <h2>Patient-wise Health Records</h2>
            <p>Review recorded health measurements and timestamps.</p>
          </div>

          <span className="report-count">
            {filteredHealthData.length} Records
          </span>
        </div>

        <div className="report-filter">
          <label htmlFor="patient-filter">Filter by Patient</label>

          <select
            id="patient-filter"
            value={selectedPatient}
            onChange={(e) => setSelectedPatient(e.target.value)}
          >
            <option value="all">All Patients</option>

            {patients.map((patient) => (
              <option key={patient._id} value={patient._id}>
                {patient.name}
              </option>
            ))}
          </select>
        </div>

        <div className="report-table-wrapper">
          <table className="reports-table health-record-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date</th>
                <th>Time</th>
                <th>Height</th>
                <th>Weight</th>
                <th>Blood Pressure</th>
                <th>Heart Rate</th>
                <th>Blood Sugar</th>
                <th>Temperature</th>
              </tr>
            </thead>

            <tbody>
              {filteredHealthData.map((health) => (
                <tr key={health._id}>
                  <td>
                    <strong>
                      {health.patient?.name || "Not assigned"}
                    </strong>
                  </td>

                  <td>{formatDate(health.createdAt)}</td>
                  <td>{formatTime(health.createdAt)}</td>
                  <td>{health.height} cm</td>
                  <td>{health.weight} kg</td>
                  <td>{health.bloodPressure}</td>
                  <td>{health.heartRate} bpm</td>
                  <td>{health.bloodSugar} mg/dL</td>
                  <td>{health.temperature} °C</td>
                </tr>
              ))}

              {filteredHealthData.length === 0 && (
                <tr>
                  <td colSpan="9" className="report-empty">
                    No health records found for this selection.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="reports-footer">
        CarePulse · Patient Reports & Health Records
      </p>
    </div>
  );
}

export default Reports;



