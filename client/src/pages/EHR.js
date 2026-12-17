
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

const sections = {
  medicalHistory: {
    title: "Medical History",
    fields: [
      { name: "condition", label: "Medical Condition", required: true },
      { name: "details", label: "Details", type: "textarea" },
      { name: "diagnosedDate", label: "Diagnosed Date", type: "date" },
    ],
  },
  allergies: {
    title: "Allergies",
    fields: [
      { name: "name", label: "Allergy Name", required: true },
      { name: "reaction", label: "Reaction" },
      {
        name: "severity",
        label: "Severity",
        type: "select",
        options: ["Mild", "Moderate", "Severe", "Unknown"],
      },
      { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  medications: {
    title: "Medications",
    fields: [
      { name: "name", label: "Medication Name", required: true },
      { name: "dosage", label: "Dosage" },
      { name: "frequency", label: "Frequency" },
      { name: "startDate", label: "Start Date", type: "date" },
      { name: "endDate", label: "End Date", type: "date" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["Active", "Completed", "Stopped"],
      },
    ],
  },
  diagnoses: {
    title: "Diagnoses",
    fields: [
      { name: "condition", label: "Diagnosis", required: true },
      { name: "notes", label: "Clinical Notes", type: "textarea" },
      { name: "diagnosedBy", label: "Diagnosed By" },
      { name: "date", label: "Date", type: "date" },
    ],
  },
  treatmentPlans: {
    title: "Treatment Plans",
    fields: [
      { name: "title", label: "Treatment Title", required: true },
      { name: "description", label: "Description", type: "textarea" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["Planned", "In Progress", "Completed"],
      },
      { name: "startDate", label: "Start Date", type: "date" },
      { name: "endDate", label: "End Date", type: "date" },
    ],
  },
};

function EHR() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState("");
  const [ehrData, setEhrData] = useState(null);
  const [activeSection, setActiveSection] = useState("medicalHistory");
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  const requestHeaders = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    loadPatients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadPatients = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/patients`, {
        headers: requestHeaders,
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load patients");
      }

      const data = await response.json();
      const patientList = Array.isArray(data)
        ? data
        : data.patients || [];

      setPatients(patientList);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadEHR = async (patientId) => {
    if (!patientId) {
      setEhrData(null);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/ehr/patient/${patientId}`,
        { headers: requestHeaders }
      );

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load EHR");
      }

      setEhrData(data.patient);
    } catch (err) {
      setError(err.message);
      setEhrData(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePatientChange = (event) => {
    const patientId = event.target.value;
    setSelectedPatient(patientId);
    setFormData({});
    loadEHR(patientId);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSectionChange = (section) => {
    setActiveSection(section);
    setFormData({});
    setMessage("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedPatient) {
      setError("Please select a patient first.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/ehr/patient/${selectedPatient}/${activeSection}`,
        {
          method: "POST",
          headers: requestHeaders,
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to save information");
      }

      setEhrData(data.patient);
      setFormData({});
      setMessage("EHR information saved successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const currentSection = sections[activeSection];
  const records = ehrData?.[activeSection] || [];

  const styles = {
    page: {
      padding: "24px",
      color: "#29434a",
      maxWidth: "1200px",
      margin: "0 auto",
    },
    heading: {
      marginBottom: "24px",
    },
    card: {
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "12px",
      padding: "20px",
      marginBottom: "20px",
      boxShadow: "0 3px 12px rgba(0,0,0,0.04)",
    },
    label: {
      display: "block",
      fontWeight: "600",
      marginBottom: "7px",
      fontSize: "14px",
    },
    input: {
      width: "100%",
      padding: "11px",
      border: "1px solid #cbd5e1",
      borderRadius: "7px",
      marginBottom: "16px",
      boxSizing: "border-box",
      fontSize: "14px",
    },
    button: {
      background: "#0d9488",
      color: "#ffffff",
      border: "none",
      padding: "11px 18px",
      borderRadius: "7px",
      cursor: "pointer",
      fontWeight: "600",
    },
    tab: {
      padding: "10px 14px",
      border: "1px solid #dbe4e8",
      borderRadius: "7px",
      background: "#ffffff",
      cursor: "pointer",
      color: "#29434a",
    },
    record: {
      padding: "13px",
      border: "1px solid #e2e8f0",
      borderRadius: "8px",
      marginBottom: "10px",
      background: "#f8fafc",
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.heading}>
        <p style={{ color: "#0d9488", fontWeight: "700" }}>
          CAREPULSE / CLINICAL MANAGEMENT
        </p>

        <h1>Electronic Health Records</h1>

        <p>Manage patient medical information in one place.</p>
      </div>

      {error && (
        <div role="alert" style={{ color: "#b91c1c", marginBottom: "15px" }}>
          {error}
        </div>
      )}

      {message && (
        <div role="status" style={{ color: "#047857", marginBottom: "15px" }}>
          {message}
        </div>
      )}

      <div style={styles.card}>
        <label style={styles.label}>Select Patient</label>

        <select
          style={styles.input}
          value={selectedPatient}
          onChange={handlePatientChange}
        >
          <option value="">-- Select Patient --</option>

          {patients.map((patient) => (
            <option key={patient._id} value={patient._id}>
              {patient.name} - {patient.phone}
            </option>
          ))}
        </select>

        {ehrData && (
          <div>
            <h3>{ehrData.name}</h3>
            <p>
              Age: {ehrData.age} | Gender: {ehrData.gender} | Condition:{" "}
              {ehrData.disease}
            </p>
          </div>
        )}
      </div>

      {selectedPatient && (
        <>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "9px",
              marginBottom: "20px",
            }}
          >
            {Object.entries(sections).map(([key, section]) => (
              <button
                key={key}
                type="button"
                onClick={() => handleSectionChange(key)}
                style={{
                  ...styles.tab,
                  background:
                    activeSection === key ? "#0d9488" : "#ffffff",
                  color: activeSection === key ? "#ffffff" : "#29434a",
                }}
              >
                {section.title}
              </button>
            ))}
          </div>

          <div style={styles.card}>
            <h2>Add {currentSection.title}</h2>

            <form onSubmit={handleSubmit}>
              {currentSection.fields.map((field) => (
                <div key={field.name}>
                  <label style={styles.label}>
                    {field.label}
                    {field.required ? " *" : ""}
                  </label>

                  {field.type === "textarea" ? (
                    <textarea
                      name={field.name}
                      value={formData[field.name] || ""}
                      onChange={handleInputChange}
                      required={field.required}
                      rows={3}
                      style={styles.input}
                    />
                  ) : field.type === "select" ? (
                    <select
                      name={field.name}
                      value={formData[field.name] || ""}
                      onChange={handleInputChange}
                      style={styles.input}
                    >
                      <option value="">Select {field.label}</option>

                      {field.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type || "text"}
                      name={field.name}
                      value={formData[field.name] || ""}
                      onChange={handleInputChange}
                      required={field.required}
                      style={styles.input}
                    />
                  )}
                </div>
              ))}

              <button
                type="submit"
                disabled={saving}
                style={{
                  ...styles.button,
                  opacity: saving ? 0.6 : 1,
                }}
              >
                {saving ? "Saving..." : "Save Information"}
              </button>
            </form>
          </div>

          <div style={styles.card}>
            <h2>Existing {currentSection.title}</h2>

            {loading ? (
              <p>Loading records...</p>
            ) : records.length === 0 ? (
              <p>No records available in this section.</p>
            ) : (
              records.map((record, index) => (
                <div key={record._id || index} style={styles.record}>
                  {currentSection.fields.map((field) => {
                    const value = record[field.name];

                    if (!value) return null;

                    return (
                      <p key={field.name}>
                        <strong>{field.label}: </strong>
                        {field.type === "date" ||
                        field.name === "date" ||
                        field.name === "diagnosedDate" ||
                        field.name === "startDate" ||
                        field.name === "endDate"
                          ? new Date(value).toLocaleDateString()
                          : String(value)}
                      </p>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </>
      )}

      {!selectedPatient && !loading && (
        <div style={styles.card}>
          Select a patient to view and manage their medical records.
        </div>
      )}
    </div>
  );
}

export default EHR;
