
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Patients.css";

function Patients() {
  const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000";

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingPatient, setEditingPatient] = useState(null);
  const [saving, setSaving] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const role = user?.role || "patient";
  const canEdit = ["admin", "doctor", "nurse"].includes(role);
  const canDelete = role === "admin";

  const token = localStorage.getItem("token");

  const loadPatients = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/patients`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load patients.");
      }

      setPatients(data.patients || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredPatients = patients.filter((patient) => {
    const query = search.toLowerCase();

    return (
      patient.name?.toLowerCase().includes(query) ||
      patient.phone?.toLowerCase().includes(query) ||
      patient.disease?.toLowerCase().includes(query)
    );
  });

  const handleEdit = (patient) => {
    setEditingPatient({
      ...patient,
      age: String(patient.age),
    });
    setMessage("");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/patients/update/${editingPatient._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editingPatient.name,
            age: Number(editingPatient.age),
            gender: editingPatient.gender,
            disease: editingPatient.disease,
            phone: editingPatient.phone,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update patient.");
      }

      setMessage("Patient updated successfully!");
      setEditingPatient(null);
      await loadPatients();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (patient) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${patient.name}?`
    );

    if (!confirmed) return;

    try {
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/patients/delete/${patient._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete patient.");
      }

      setMessage("Patient deleted successfully!");
      await loadPatients();
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="patients-page">
      <div className="patients-heading">
        <div>
          <span className="patients-eyebrow">PATIENT MANAGEMENT</span>
          <h1>Patients</h1>
          <p>View and manage registered patient information.</p>
        </div>

        {["admin", "doctor", "nurse", "receptionist"].includes(role) && (
          <Link to="/addpatient" className="patients-add-btn">
            + Add New Patient
          </Link>
        )}
      </div>

      <div className="patients-summary">
        <div>
          <span>Total Patients</span>
          <h2>{patients.length}</h2>
        </div>
        <div>
          <span>Search Results</span>
          <h2>{filteredPatients.length}</h2>
        </div>
      </div>

      <div className="patients-toolbar">
        <input
          type="search"
          placeholder="Search by name, phone or disease..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {message && (
        <div className="patients-message">{message}</div>
      )}

      {loading ? (
        <p className="patients-empty">Loading patients...</p>
      ) : error ? (
        <p className="patients-error">{error}</p>
      ) : filteredPatients.length === 0 ? (
        <div className="patients-empty">
          {search ? "No matching patients found." : "No patients registered yet."}
        </div>
      ) : (
        <div className="patients-table-wrapper">
          <table className="patients-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Medical Condition</th>
                <th>Phone</th>
                {(canEdit || canDelete) && <th>Actions</th>}
              </tr>
            </thead>

            <tbody>
              {filteredPatients.map((patient) => (
                <tr key={patient._id}>
                  <td>
                    <strong>{patient.name}</strong>
                  </td>
                  <td>{patient.age}</td>
                  <td>{patient.gender}</td>
                  <td>{patient.disease}</td>
                  <td>{patient.phone}</td>

                  {(canEdit || canDelete) && (
                    <td className="patients-actions">
                      {canEdit && (
                        <button
                          className="patients-edit-btn"
                          onClick={() => handleEdit(patient)}
                        >
                          Edit
                        </button>
                      )}

                      {canDelete && (
                        <button
                          className="patients-delete-btn"
                          onClick={() => handleDelete(patient)}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editingPatient && (
        <div className="patients-modal-overlay">
          <div className="patients-modal">
            <h2>Edit Patient</h2>

            <form onSubmit={handleUpdate}>
              <label>Full Name</label>
              <input
                value={editingPatient.name || ""}
                onChange={(e) =>
                  setEditingPatient({
                    ...editingPatient,
                    name: e.target.value,
                  })
                }
                required
              />

              <label>Age</label>
              <input
                type="number"
                min="1"
                max="120"
                value={editingPatient.age || ""}
                onChange={(e) =>
                  setEditingPatient({
                    ...editingPatient,
                    age: e.target.value,
                  })
                }
                required
              />

              <label>Gender</label>
              <select
                value={editingPatient.gender || ""}
                onChange={(e) =>
                  setEditingPatient({
                    ...editingPatient,
                    gender: e.target.value,
                  })
                }
                required
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              <label>Medical Condition</label>
              <input
                value={editingPatient.disease || ""}
                onChange={(e) =>
                  setEditingPatient({
                    ...editingPatient,
                    disease: e.target.value,
                  })
                }
                required
              />

              <label>Phone</label>
              <input
                value={editingPatient.phone || ""}
                onChange={(e) =>
                  setEditingPatient({
                    ...editingPatient,
                    phone: e.target.value,
                  })
                }
                required
              />

              <div className="patients-modal-actions">
                <button
                  type="button"
                  onClick={() => setEditingPatient(null)}
                >
                  Cancel
                </button>

                <button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Patients;
