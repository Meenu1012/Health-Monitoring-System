
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./HealthForm.css";

function HealthForm() {
  const navigate = useNavigate();

  const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000";

  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState("");

  const [health, setHealth] = useState({
    height: "",
    weight: "",
    bloodPressure: "",
    heartRate: "",
    bloodSugar: "",
    temperature: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // FETCH PATIENTS
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const res = await fetch(`${API_URL}/api/patients`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Unable to fetch patients");
        }

        setPatients(
          Array.isArray(data) ? data : data.patients || []
        );
      } catch (error) {
        setMessage(error.message);
        setMessageType("error");
      }
    };

    fetchPatients();
  }, [API_URL, navigate]);

  const handleChange = (e) => {
    setHealth({
      ...health,
      [e.target.name]: e.target.value,
    });

    setMessage("");
  };

  // HEALTH ALERTS
  const checkHealthAlerts = () => {
    const alerts = [];

    const bp = health.bloodPressure.match(/^(\d+)\s*\/\s*(\d+)$/);

    if (Number(health.heartRate) > 100) {
      alerts.push("Heart rate is above 100 bpm.");
    }

    if (Number(health.temperature) >= 38) {
      alerts.push("Temperature is 38°C or higher.");
    }

    if (bp && (Number(bp[1]) >= 140 || Number(bp[2]) >= 90)) {
      alerts.push("Blood pressure is 140/90 mmHg or higher.");
    }

    if (Number(health.bloodSugar) >= 200) {
      alerts.push(
        "Blood sugar is 200 mg/dL or higher. Meal timing matters."
      );
    }

    return alerts;
  };

  // SAVE HEALTH DATA
  const saveHealthData = async (e) => {
    e.preventDefault();

    if (!selectedPatient) {
      setMessage("Please select a patient.");
      setMessageType("error");
      return;
    }

    if (Object.values(health).some((value) => value === "")) {
      setMessage("Please fill in all fields.");
      setMessageType("error");
      return;
    }

    if (
      Number(health.height) <= 0 ||
      Number(health.weight) <= 0 ||
      Number(health.heartRate) <= 0 ||
      Number(health.bloodSugar) < 0 ||
      Number(health.temperature) <= 0
    ) {
      setMessage("Please enter valid readings.");
      setMessageType("error");
      return;
    }

    if (!/^\d+\s*\/\s*\d+$/.test(health.bloodPressure)) {
      setMessage("Enter blood pressure in format 120/80.");
      setMessageType("error");
      return;
    }

    try {
      setSubmitting(true);

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const res = await fetch(`${API_URL}/api/health/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          patient: selectedPatient,
          ...health,
          height: Number(health.height),
          weight: Number(health.weight),
          heartRate: Number(health.heartRate),
          bloodSugar: Number(health.bloodSugar),
          temperature: Number(health.temperature),
        }),
      });

      const data = await res.json();

      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (!res.ok) {
        throw new Error(
          data.message || "Failed to save health data"
        );
      }

      const alerts = checkHealthAlerts();

      if (alerts.length > 0) {
        setMessage(
          "Record saved. Please review: " + alerts.join(" ")
        );
        setMessageType("warning");
      } else {
        setMessage("Health record saved successfully!");
        setMessageType("success");
      }

      setHealth({
        height: "",
        weight: "",
        bloodPressure: "",
        heartRate: "",
        bloodSugar: "",
        temperature: "",
      });

      setSelectedPatient("");
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  };

  const fields = [
    {
      name: "height",
      label: "Height",
      unit: "cm",
      placeholder: "e.g. 165",
      icon: "↕",
    },
    {
      name: "weight",
      label: "Weight",
      unit: "kg",
      placeholder: "e.g. 60",
      icon: "⚖",
    },
    {
      name: "bloodPressure",
      label: "Blood Pressure",
      unit: "mmHg",
      placeholder: "120/80",
      icon: "♡",
    },
    {
      name: "heartRate",
      label: "Heart Rate",
      unit: "bpm",
      placeholder: "e.g. 75",
      icon: "♥",
    },
    {
      name: "bloodSugar",
      label: "Blood Sugar",
      unit: "mg/dL",
      placeholder: "e.g. 110",
      icon: "◉",
    },
    {
      name: "temperature",
      label: "Body Temperature",
      unit: "°C",
      placeholder: "e.g. 36.8",
      icon: "🌡",
    },
  ];

  return (
    <div className="health-page">
      <div className="health-heading">
        <div>
          <span className="health-eyebrow">PATIENT CARE</span>
          <h1>Health Monitoring</h1>
          <p>
            Record and monitor important patient health measurements.
          </p>
        </div>

        <div className="health-heading-icon">♡</div>
      </div>

      <div className="health-form-card">
        <div className="health-card-heading">
          <div>
            <h2>New Health Record</h2>
            <p>Enter the patient's latest health readings below.</p>
          </div>

          <span className="health-secure">● Secure Record</span>
        </div>

        <form onSubmit={saveHealthData}>
          <div className="health-section-title">
            <span>01</span>
            Patient Information
          </div>

          <label className="health-label" htmlFor="patient">
            Select Patient
          </label>

          <select
            id="patient"
            className="health-input"
            value={selectedPatient}
            onChange={(e) => {
              setSelectedPatient(e.target.value);
              setMessage("");
            }}
          >
            <option value="">Choose a registered patient</option>

            {patients.map((patient) => (
              <option key={patient._id} value={patient._id}>
                {patient.name} - {patient.disease}
              </option>
            ))}
          </select>

          <div className="health-section-title health-vitals-title">
            <span>02</span>
            Vital Measurements
          </div>

          <div className="health-fields-grid">
            {fields.map((field) => (
              <div className="health-field" key={field.name}>
                <label
                  className="health-label"
                  htmlFor={field.name}
                >
                  <span className="health-field-icon">
                    {field.icon}
                  </span>

                  {field.label}

                  <span className="health-unit">
                    {field.unit}
                  </span>
                </label>

                <input
                  id={field.name}
                  className="health-input"
                  type={
                    field.name === "bloodPressure"
                      ? "text"
                      : "number"
                  }
                  step={
                    field.name === "temperature" ? "0.1" : "any"
                  }
                  min={field.name === "bloodSugar" ? "0" : "0.1"}
                  name={field.name}
                  placeholder={field.placeholder}
                  value={health[field.name]}
                  onChange={handleChange}
                />
              </div>
            ))}
          </div>

          {message && (
            <div className={`health-message ${messageType}`}>
              {message}
            </div>
          )}

          <div className="health-form-actions">
            <button
              type="button"
              className="health-clear-btn"
              onClick={() => {
                setHealth({
                  height: "",
                  weight: "",
                  bloodPressure: "",
                  heartRate: "",
                  bloodSugar: "",
                  temperature: "",
                });

                setSelectedPatient("");
                setMessage("");
              }}
            >
              Clear Form
            </button>

            <button
              type="submit"
              className="health-save-btn"
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Save Health Record →"}
            </button>
          </div>
        </form>
      </div>

      <p className="health-note">
        Health alerts are screening indicators, not medical diagnoses.
      </p>
    </div>
  );
}

export default HealthForm;
