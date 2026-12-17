
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./HealthRecords.css";

function HealthRecords() {
  const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000";

  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedPatients, setSelectedPatients] = useState({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [linking, setLinking] = useState("");
  const [message, setMessage] = useState("");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [recordsResponse, patientsResponse] = await Promise.all([
          fetch(`${API_URL}/api/health`, { headers }),
          fetch(`${API_URL}/api/patients`, { headers }),
        ]);

        if (
          recordsResponse.status === 401 ||
          patientsResponse.status === 401
        ) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        const recordsData = await recordsResponse.json();
        const patientsData = await patientsResponse.json();

        if (!recordsResponse.ok) {
          throw new Error(
            recordsData.message || "Unable to fetch health records."
          );
        }

        if (!patientsResponse.ok) {
          throw new Error(
            patientsData.message || "Unable to fetch patients."
          );
        }

        setRecords(
          Array.isArray(recordsData) ? recordsData : []
        );

        setPatients(
          Array.isArray(patientsData)
            ? patientsData
            : patientsData.patients || []
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [API_URL, navigate]);

  const handlePatientChange = (recordId, patientId) => {
    setSelectedPatients((previous) => ({
      ...previous,
      [recordId]: patientId,
    }));
  };

  const handleLinkPatient = async (recordId) => {
    const patientId = selectedPatients[recordId];

    if (!patientId) {
      setMessage("Please select a patient first.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure this health record belongs to the selected patient? This will permanently update its patient link."
    );

    if (!confirmed) return;

    try {
      setLinking(recordId);
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/health/link/${recordId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ patientId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to link patient.");
      }

      setRecords((previous) =>
        previous.map((record) =>
          record._id === recordId ? data.health : record
        )
      );

      setSelectedPatients((previous) => ({
        ...previous,
        [recordId]: "",
      }));

      setMessage("Patient linked successfully!");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLinking("");
    }
  };

  const filteredRecords = records.filter((record) => {
    const query = search.toLowerCase();

    const patientName =
      record.patient?.name?.toLowerCase() || "";

    return (
      patientName.includes(query) ||
      String(record.bloodPressure || "")
        .toLowerCase()
        .includes(query)
    );
  });

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="health-records-page">
      <div className="health-records-heading">
        <div>
          <span className="health-records-eyebrow">
            PATIENT CARE
          </span>
          <h1>Health Records</h1>
          <p>
            View and monitor registered patient health measurements.
          </p>
        </div>

        <Link
          to="/healthform"
          className="health-records-add-btn"
        >
          + Add Health Record
        </Link>
      </div>

      <div className="health-records-summary">
        <div className="health-records-summary-card">
          <span>Total Health Records</span>
          <h2>{records.length}</h2>
        </div>

        <div className="health-records-summary-card">
          <span>Search Results</span>
          <h2>{filteredRecords.length}</h2>
        </div>
      </div>

      <div className="health-records-search">
        <input
          type="search"
          placeholder="Search by patient name or blood pressure..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {message && (
        <div
          style={{
            padding: "12px",
            marginBottom: "15px",
            borderRadius: "8px",
            background: "#e8f4ff",
            color: "#174b75",
          }}
        >
          {message}
        </div>
      )}

      {loading ? (
        <div className="health-records-empty">
          Loading health records...
        </div>
      ) : error ? (
        <div className="health-records-error">
          {error}
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="health-records-empty">
          {search
            ? "No matching health records found."
            : "No health records available yet."}
        </div>
      ) : (
        <div className="health-records-table-wrapper">
          <table className="health-records-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date</th>
                <th>Height</th>
                <th>Weight</th>
                <th>Blood Pressure</th>
                <th>Heart Rate</th>
                <th>Blood Sugar</th>
                <th>Temperature</th>
                {isAdmin && <th>Action</th>}
              </tr>
            </thead>

            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record._id}>
                  <td>
                    <strong>
                      {record.patient?.name || "Patient Not Linked"}
                    </strong>
                  </td>

                  <td>{formatDate(record.createdAt)}</td>
                  <td>{record.height} cm</td>
                  <td>{record.weight} kg</td>
                  <td>{record.bloodPressure} mmHg</td>
                  <td>{record.heartRate} bpm</td>
                  <td>{record.bloodSugar} mg/dL</td>
                  <td>{record.temperature} °C</td>

                  {isAdmin && (
                    <td>
                      {!record.patient ? (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "8px",
                            minWidth: "150px",
                          }}
                        >
                          <select
                            value={selectedPatients[record._id] || ""}
                            onChange={(e) =>
                              handlePatientChange(
                                record._id,
                                e.target.value
                              )
                            }
                          >
                            <option value="">
                              Select Patient
                            </option>

                            {patients.map((patient) => (
                              <option
                                key={patient._id}
                                value={patient._id}
                              >
                                {patient.name}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            disabled={
                              !selectedPatients[record._id] ||
                              linking === record._id
                            }
                            onClick={() =>
                              handleLinkPatient(record._id)
                            }
                          >
                            {linking === record._id
                              ? "Linking..."
                              : "Link Patient"}
                          </button>
                        </div>
                      ) : (
                        <span>Linked</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default HealthRecords;
