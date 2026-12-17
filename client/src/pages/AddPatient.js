
import React, { useState } from "react";
import "./AddPatient.css";

function AddPatient() {
  const [patient, setPatient] = useState({
    name: "",
    age: "",
    gender: "",
    disease: "",
    phone: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000";

  const handleChange = (e) => {
    setPatient({
      ...patient,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setSubmitting(true);

    try {
      // Get JWT token
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login first to register a patient.");
      }

      const response = await fetch(`${API_URL}/api/patients/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...patient,
          age: Number(patient.age),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Failed to add patient"
        );
      }

      setMessage("Patient registered successfully!");
      setMessageType("success");

      setPatient({
        name: "",
        age: "",
        gender: "",
        disease: "",
        phone: "",
      });

    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="patient-page">

      <div className="patient-page-heading">
        <div>
          <span className="patient-eyebrow">PATIENT MANAGEMENT</span>
          <h1>Register New Patient</h1>
          <p>Add patient information to your healthcare system.</p>
        </div>

        <div className="patient-heading-icon">👤</div>
      </div>

      <div className="patient-form-layout">

        <div className="patient-info-card">
          <div className="patient-info-icon">🩺</div>
          <h2>Patient Registration</h2>
          <p>
            Enter the patient's details carefully.
            These details will be stored securely in your
            patient database.
          </p>

          <div className="patient-info-points">
            <div>✓ Patient information</div>
            <div>✓ Contact details</div>
            <div>✓ Medical information</div>
          </div>
        </div>

        <div className="patient-form-card">
          <div className="form-card-heading">
            <h2>Personal Information</h2>
            <span>All fields are required</span>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="patient-form-grid">

              <div className="patient-field">
                <label>Full Name</label>
                <input
                  name="name"
                  placeholder="Enter patient's full name"
                  value={patient.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="patient-field">
                <label>Age</label>
                <input
                  type="number"
                  name="age"
                  placeholder="Enter age"
                  min="1"
                  max="120"
                  value={patient.age}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="patient-field">
                <label>Gender</label>
                <select
                  name="gender"
                  value={patient.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="patient-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter phone number"
                  value={patient.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="patient-field full-width">
                <label>Medical Condition / Disease</label>
                <input
                  name="disease"
                  placeholder="Enter medical condition"
                  value={patient.disease}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            {message && (
              <div className={`patient-message ${messageType}`}>
                {messageType === "success" ? "✓ " : "⚠ "}
                {message}
              </div>
            )}

            <div className="patient-form-actions">
              <button
                type="button"
                className="clear-patient-btn"
                onClick={() => {
                  setPatient({
                    name: "",
                    age: "",
                    gender: "",
                    disease: "",
                    phone: "",
                  });
                  setMessage("");
                }}
              >
                Clear Form
              </button>

              <button
                type="submit"
                className="submit-patient-btn"
                disabled={submitting}
              >
                {submitting ? "Registering..." : "✓ Register Patient"}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}

export default AddPatient;
