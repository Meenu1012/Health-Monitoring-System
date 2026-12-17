
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function ClinicalNotes() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    patientId: "",
    symptoms: "",
    observations: "",
    assessment: "",
    followUpInstructions: "",
  });

  const token = localStorage.getItem("token");

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const role = user?.role || "patient";

  const canCreate = ["admin", "doctor", "nurse"].includes(role);
  const canReview = ["admin", "doctor"].includes(role);

  const getHeaders = () => ({
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  });

  const handleUnauthorized = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const loadPatients = async () => {
    const response = await fetch(
      `${API_URL}/api/patients`,
      {
        headers: getHeaders(),
      }
    );

    if (response.status === 401) {
      handleUnauthorized();
      throw new Error("Please log in again.");
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load patients.");
    }

    const patientList = Array.isArray(data)
      ? data
      : data.patients || [];

    setPatients(patientList);
  };

  const loadNotes = async () => {
    const response = await fetch(
      `${API_URL}/api/clinical-notes`,
      {
        headers: getHeaders(),
      }
    );

    if (response.status === 401) {
      handleUnauthorized();
      throw new Error("Please log in again.");
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load clinical notes.");
    }

    setNotes(data.notes || []);
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      await loadPatients();
      await loadNotes();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/clinical-notes`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(form),
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save note.");
      }

      setMessage("Clinical note saved successfully!");

      setForm({
        patientId: "",
        symptoms: "",
        observations: "",
        assessment: "",
        followUpInstructions: "",
      });

      await loadNotes();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const reviewNote = async (id, reviewStatus) => {
    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/clinical-notes/${id}/review`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify({ reviewStatus }),
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Review update failed.");
      }

      setMessage("Review status updated successfully!");
      await loadNotes();
    } catch (err) {
      setError(err.message);
    }
  };

  const styles = {
    page: {
      maxWidth: "1100px",
      margin: "30px auto",
      padding: "20px",
      color: "#29434a",
    },
    card: {
      background: "#fff",
      padding: "24px",
      borderRadius: "12px",
      marginBottom: "24px",
      boxShadow: "0 3px 15px rgba(0,0,0,0.07)",
    },
    input: {
      width: "100%",
      padding: "12px",
      marginTop: "7px",
      marginBottom: "16px",
      border: "1px solid #d5e1e2",
      borderRadius: "7px",
      boxSizing: "border-box",
      fontSize: "14px",
    },
    button: {
      background: "#0d9488",
      color: "#fff",
      padding: "12px 20px",
      border: "none",
      borderRadius: "7px",
      cursor: "pointer",
      margin: "5px",
    },
  };

  if (loading) {
    return <div style={styles.page}>Loading clinical notes...</div>;
  }

  return (
    <div style={styles.page}>
      <h1>Clinical Notes</h1>
      <p>Patient consultation documentation and doctor review.</p>

      {message && (
        <p style={{ color: "green", fontWeight: "bold" }}>
          {message}
        </p>
      )}

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}

      {canCreate && (
        <div style={styles.card}>
          <h2>Create Clinical Note</h2>

          <form onSubmit={handleSubmit}>
            <label>Select Patient</label>

            <select
              name="patientId"
              value={form.patientId}
              onChange={handleChange}
              required
              style={styles.input}
            >
              <option value="">
                {patients.length === 0
                  ? "No patients found"
                  : "Choose a patient"}
              </option>

              {patients.map((patient) => (
                <option key={patient._id} value={patient._id}>
                  {patient.name} - {patient.phone}
                </option>
              ))}
            </select>

            {patients.length === 0 && (
              <p style={{ color: "#dc2626" }}>
                No patients were returned. Check your login role and patient API.
              </p>
            )}

            <label>Symptoms</label>
            <textarea
              name="symptoms"
              value={form.symptoms}
              onChange={handleChange}
              required
              rows="3"
              style={styles.input}
              placeholder="Enter symptoms"
            />

            <label>Clinical Observations</label>
            <textarea
              name="observations"
              value={form.observations}
              onChange={handleChange}
              rows="3"
              style={styles.input}
              placeholder="Enter observations"
            />

            <label>Clinical Assessment</label>
            <textarea
              name="assessment"
              value={form.assessment}
              onChange={handleChange}
              required
              rows="3"
              style={styles.input}
              placeholder="Enter assessment"
            />

            <label>Follow-up Instructions</label>
            <textarea
              name="followUpInstructions"
              value={form.followUpInstructions}
              onChange={handleChange}
              rows="3"
              style={styles.input}
              placeholder="Enter follow-up instructions"
            />

            <button
              type="submit"
              disabled={saving || patients.length === 0}
              style={styles.button}
            >
              {saving ? "Saving..." : "Save Clinical Note"}
            </button>
          </form>
        </div>
      )}

      <div style={styles.card}>
        <h2>Saved Clinical Notes</h2>

        {notes.length === 0 ? (
          <p>No clinical notes available.</p>
        ) : (
          notes.map((note) => (
            <div
              key={note._id}
              style={{
                border: "1px solid #ddd",
                padding: "18px",
                borderRadius: "9px",
                marginBottom: "15px",
              }}
            >
              <h3>{note.patient?.name || "Patient"}</h3>
              <p><strong>Symptoms:</strong> {note.symptoms}</p>
              <p><strong>Observations:</strong> {note.observations || "Not entered"}</p>
              <p><strong>Assessment:</strong> {note.assessment}</p>
              <p><strong>Follow-up:</strong> {note.followUpInstructions || "Not entered"}</p>
              <p><strong>Doctor:</strong> {note.doctor?.name || "Unknown"}</p>
              <p><strong>Status:</strong> {note.reviewStatus}</p>

              {note.reviewedBy && (
                <p><strong>Reviewed By:</strong> {note.reviewedBy.name}</p>
              )}

              {canReview && note.reviewStatus === "Pending" && (
                <>
                  <button
                    style={styles.button}
                    onClick={() => reviewNote(note._id, "Reviewed")}
                  >
                    Mark Reviewed
                  </button>

                  <button
                    style={styles.button}
                    onClick={() => reviewNote(note._id, "Approved")}
                  >
                    Approve Note
                  </button>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ClinicalNotes;
