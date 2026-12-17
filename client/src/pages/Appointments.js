
import React, { useEffect, useState } from "react";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function Appointments() {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);

  const [form, setForm] = useState({
    patientId: "",
    doctorId: user.role === "doctor" ? user.id : "",
    appointmentDate: "",
    appointmentTime: "",
    reason: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // Safely read API responses
  const readResponse = async (response) => {
    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      throw new Error(
        `API returned an unexpected response (${response.status}). Check the API URL.`
      );
    }

    return response.json();
  };

  // LOAD PATIENTS, DOCTORS AND APPOINTMENTS
  const loadData = async () => {
    try {
      if (!token) {
        throw new Error("Please login again to continue.");
      }

      const [
        patientResponse,
        appointmentResponse,
        doctorResponse,
      ] = await Promise.all([
        fetch(`${API_URL}/api/patients`, { headers }),
        fetch(`${API_URL}/api/appointments`, { headers }),
        fetch(`${API_URL}/api/users/doctors`, { headers }),
      ]);

      const patientData = await readResponse(patientResponse);
      const appointmentData = await readResponse(appointmentResponse);
      const doctorData = await readResponse(doctorResponse);

      if (!patientResponse.ok) {
        throw new Error(patientData.message || "Unable to load patients");
      }

      if (!appointmentResponse.ok) {
        throw new Error(
          appointmentData.message || "Unable to load appointments"
        );
      }

      if (!doctorResponse.ok) {
        throw new Error(
          doctorData.message || "Unable to load doctors"
        );
      }

      setPatients(
        Array.isArray(patientData)
          ? patientData
          : patientData.patients || []
      );

      setAppointments(
        appointmentData.appointments || []
      );

      setDoctors(doctorData.users || []);

      setMessage("");
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // FORM INPUT HANDLING
  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  // CREATE APPOINTMENT
  const createAppointment = async (event) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/appointments`,
        {
          method: "POST",
          headers,
          body: JSON.stringify(form),
        }
      );

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message || "Appointment creation failed"
        );
      }

      setMessage("Appointment scheduled successfully!");

      setForm({
        patientId: "",
        doctorId: user.role === "doctor" ? user.id : "",
        appointmentDate: "",
        appointmentTime: "",
        reason: "",
      });

      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // UPDATE APPOINTMENT STATUS
  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `${API_URL}/api/appointments/${id}/status`,
        {
          method: "PUT",
          headers,
          body: JSON.stringify({ status }),
        }
      );

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message || "Status update failed"
        );
      }

      setMessage("Appointment status updated successfully.");

      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div style={styles.page}>

      <div style={styles.heading}>
        <p style={styles.eyebrow}>CARE MANAGEMENT</p>
        <h1>Appointment Scheduling</h1>
        <p>Schedule consultations and manage appointments.</p>
      </div>

      {message && (
        <div style={styles.message}>
          {message}
        </div>
      )}

      {/* BOOK APPOINTMENT */}

      <div style={styles.card}>
        <h2>Book New Appointment</h2>

        <form onSubmit={createAppointment}>

          <label style={styles.label}>
            Select Patient
          </label>

          <select
            name="patientId"
            value={form.patientId}
            onChange={handleChange}
            style={styles.input}
            required
          >
            <option value="">Choose patient</option>

            {patients.map((patient) => (
              <option
                key={patient._id}
                value={patient._id}
              >
                {patient.name} - {patient.phone}
              </option>
            ))}
          </select>

          <label style={styles.label}>
            Select Doctor
          </label>

          <select
            name="doctorId"
            value={form.doctorId}
            onChange={handleChange}
            style={styles.input}
            required
            disabled={user.role === "doctor"}
          >
            <option value="">Choose doctor</option>

            {doctors.map((doctor) => (
              <option
                key={doctor._id}
                value={doctor._id}
              >
                {doctor.name} ({doctor.role})
              </option>
            ))}
          </select>

          <label style={styles.label}>
            Appointment Date
          </label>

          <input
            type="date"
            name="appointmentDate"
            value={form.appointmentDate}
            onChange={handleChange}
            min={new Date().toISOString().split("T")[0]}
            style={styles.input}
            required
          />

          <label style={styles.label}>
            Appointment Time
          </label>

          <input
            type="time"
            name="appointmentTime"
            value={form.appointmentTime}
            onChange={handleChange}
            style={styles.input}
            required
          />

          <label style={styles.label}>
            Reason for Appointment
          </label>

          <textarea
            name="reason"
            value={form.reason}
            onChange={handleChange}
            placeholder="Enter consultation reason"
            style={{
              ...styles.input,
              minHeight: "90px",
            }}
            required
          />

          <button
            type="submit"
            style={styles.primary}
            disabled={loading}
          >
            {loading
              ? "Scheduling..."
              : "Schedule Appointment"}
          </button>

        </form>
      </div>

      {/* APPOINTMENT HISTORY */}

      <div style={styles.card}>
        <h2>Appointment History</h2>

        {appointments.length === 0 ? (
          <p>No appointments available yet.</p>
        ) : (
          appointments.map((appointment) => (
            <div
              key={appointment._id}
              style={styles.appointment}
            >

              <div>
                <h3>
                  {appointment.patient?.name || "Patient"}
                </h3>

                <p>
                  Doctor: {appointment.doctor?.name || "Doctor"}
                </p>

                <p>
                  Date:{" "}
                  {new Date(
                    appointment.appointmentDate
                  ).toLocaleDateString()}
                </p>

                <p>
                  Time: {appointment.appointmentTime}
                </p>

                <p>
                  Reason: {appointment.reason}
                </p>
              </div>

              <div>
                <p style={styles.status}>
                  {appointment.status}
                </p>

                {["admin", "doctor", "receptionist"].includes(
                  user.role
                ) && (
                  <select
                    style={styles.input}
                    value={appointment.status}
                    onChange={(event) =>
                      updateStatus(
                        appointment._id,
                        event.target.value
                      )
                    }
                  >
                    <option value="Scheduled">
                      Scheduled
                    </option>

                    <option value="Completed">
                      Completed
                    </option>

                    <option value="Cancelled">
                      Cancelled
                    </option>
                  </select>
                )}
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1100px",
    margin: "30px auto",
    padding: "20px",
    color: "#29434a",
  },

  heading: {
    marginBottom: "25px",
  },

  eyebrow: {
    color: "#0d9488",
    fontWeight: "bold",
    letterSpacing: "2px",
    fontSize: "12px",
  },

  card: {
    background: "#fff",
    padding: "25px",
    borderRadius: "14px",
    marginBottom: "25px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.06)",
  },

  label: {
    display: "block",
    margin: "15px 0 7px",
    fontWeight: "600",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    border: "1px solid #d6e2e3",
    borderRadius: "8px",
    marginBottom: "12px",
  },

  primary: {
    background: "#0d9488",
    color: "#fff",
    border: "none",
    padding: "13px 22px",
    borderRadius: "8px",
    cursor: "pointer",
    marginTop: "15px",
    fontWeight: "bold",
  },

  message: {
    padding: "12px",
    background: "#e6f5f3",
    borderRadius: "8px",
    marginBottom: "20px",
  },

  appointment: {
    display: "flex",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "20px",
    padding: "18px 0",
    borderBottom: "1px solid #e5eeee",
  },

  status: {
    fontWeight: "bold",
    color: "#0d9488",
  },
};

export default Appointments;
