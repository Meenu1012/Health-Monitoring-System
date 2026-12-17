
import React, { useEffect, useState } from "react";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function Billing() {
  const token = localStorage.getItem("token");

  const [patients, setPatients] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [patientId, setPatientId] = useState("");
  const [items, setItems] = useState([
    { description: "Consultation Fee", quantity: 1, unitPrice: 500 },
  ]);
  const [dueDate, setDueDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const total = items.reduce(
    (sum, item) =>
      sum +
      (Number(item.quantity) || 0) *
        (Number(item.unitPrice) || 0),
    0
  );

  const loadData = async () => {
    try {
      const [patientResponse, invoiceResponse] = await Promise.all([
        fetch(`${API_URL}/api/patients`, { headers }),
        fetch(`${API_URL}/api/billing`, { headers }),
      ]);

      const patientData = await patientResponse.json();
      const invoiceData = await invoiceResponse.json();

      if (!patientResponse.ok) {
        throw new Error(patientData.message || "Unable to load patients");
      }

      if (!invoiceResponse.ok) {
        throw new Error(invoiceData.message || "Unable to load invoices");
      }

      setPatients(
        Array.isArray(patientData)
          ? patientData
          : patientData.patients || []
      );

      setInvoices(invoiceData.invoices || []);
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    loadData();
    // Initial data load after component opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateItem = (index, field, value) => {
    setItems((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const addItem = () => {
    setItems((previous) => [
      ...previous,
      { description: "", quantity: 1, unitPrice: 0 },
    ]);
  };

  const removeItem = (index) => {
    setItems((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const createInvoice = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!patientId) {
      setMessage("Please select a patient.");
      return;
    }

    if (
      items.length === 0 ||
      items.some(
        (item) =>
          !item.description.trim() ||
          !Number.isInteger(Number(item.quantity)) ||
          Number(item.quantity) < 1 ||
          !Number.isFinite(Number(item.unitPrice)) ||
          Number(item.unitPrice) < 0
      )
    ) {
      setMessage("Please enter valid billing items.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/billing`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          patientId,
          items,
          dueDate,
          paymentMethod,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invoice creation failed");
      }

      setMessage("Invoice created successfully!");

      setItems([
        { description: "Consultation Fee", quantity: 1, unitPrice: 500 },
      ]);

      setPatientId("");
      setDueDate("");
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const updatePayment = async (invoiceId, paymentStatus) => {
    try {
      const response = await fetch(
        `${API_URL}/api/billing/${invoiceId}/payment`,
        {
          method: "PUT",
          headers,
          body: JSON.stringify({ paymentStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Payment update failed");
      }

      setMessage("Payment status updated successfully.");
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString() : "Not set";

  return (
    <div style={styles.page}>
      <div style={styles.heading}>
        <div>
          <p style={styles.eyebrow}>CARE MANAGEMENT</p>
          <h1>Medical Billing</h1>
          <p>Create invoices and manage patient payments.</p>
        </div>
      </div>

      {message && (
        <div style={styles.message}>{message}</div>
      )}

      <div style={styles.card}>
        <h2>Create New Invoice</h2>

        <form onSubmit={createInvoice}>
          <label style={styles.label}>Select Patient</label>

          <select
            style={styles.input}
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            required
          >
            <option value="">Choose patient</option>
            {patients.map((patient) => (
              <option key={patient._id} value={patient._id}>
                {patient.name} - {patient.phone}
              </option>
            ))}
          </select>

          <h3>Billing Items</h3>

          {items.map((item, index) => (
            <div key={index} style={styles.item}>
              <input
                style={styles.input}
                placeholder="Description"
                value={item.description}
                onChange={(e) =>
                  updateItem(index, "description", e.target.value)
                }
                required
              />

              <input
                style={styles.input}
                type="number"
                min="1"
                step="1"
                placeholder="Quantity"
                value={item.quantity}
                onChange={(e) =>
                  updateItem(index, "quantity", e.target.value)
                }
                required
              />

              <input
                style={styles.input}
                type="number"
                min="0"
                step="0.01"
                placeholder="Unit Price"
                value={item.unitPrice}
                onChange={(e) =>
                  updateItem(index, "unitPrice", e.target.value)
                }
                required
              />

              <button
                type="button"
                style={styles.remove}
                onClick={() => removeItem(index)}
                disabled={items.length === 1}
              >
                Remove
              </button>
            </div>
          ))}

          <button
            type="button"
            style={styles.secondary}
            onClick={addItem}
          >
            + Add Billing Item
          </button>

          <div style={styles.total}>
            Total Amount: ₹{total.toFixed(2)}
          </div>

          <label style={styles.label}>Due Date</label>
          <input
            style={styles.input}
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />

          <label style={styles.label}>Payment Method</label>
          <select
            style={styles.input}
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option value="Cash">Cash</option>
            <option value="Card">Card</option>
            <option value="UPI">UPI</option>
            <option value="Insurance">Insurance</option>
            <option value="Other">Other</option>
          </select>

          <button
            type="submit"
            style={styles.primary}
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Invoice"}
          </button>
        </form>
      </div>

      <div style={styles.card}>
        <h2>Invoice History</h2>

        {invoices.length === 0 ? (
          <p>No invoices available yet.</p>
        ) : (
          invoices.map((invoice) => (
            <div key={invoice._id} style={styles.invoice}>
              <div>
                <h3>{invoice.invoiceNumber}</h3>
                <p>
                  Patient: {invoice.patient?.name || "Unknown"}
                </p>
                <p>Phone: {invoice.patient?.phone || "-"}</p>
                <p>Created: {formatDate(invoice.createdAt)}</p>
                <p>Due: {formatDate(invoice.dueDate)}</p>
                <p>Method: {invoice.paymentMethod}</p>

                {invoice.items?.map((item, index) => (
                  <p key={index}>
                    {item.description} × {item.quantity} — ₹
                    {(item.quantity * item.unitPrice).toFixed(2)}
                  </p>
                ))}
              </div>

              <div>
                <h3>₹{Number(invoice.totalAmount).toFixed(2)}</h3>
                <p style={styles.status}>
                  {invoice.paymentStatus}
                </p>

                {["admin", "receptionist"].includes(
                  JSON.parse(localStorage.getItem("user") || "{}").role
                ) && (
                  <select
                    style={styles.input}
                    value={invoice.paymentStatus}
                    onChange={(e) =>
                      updatePayment(invoice._id, e.target.value)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Overdue">Overdue</option>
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
    background: "#ffffff",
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
  item: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1fr auto",
    gap: "10px",
    alignItems: "center",
  },
  primary: {
    background: "#0d9488",
    color: "white",
    border: "none",
    padding: "13px 22px",
    borderRadius: "8px",
    cursor: "pointer",
    marginTop: "15px",
    fontWeight: "bold",
  },
  secondary: {
    background: "#e6f5f3",
    color: "#087c72",
    border: "none",
    padding: "11px 16px",
    borderRadius: "8px",
    cursor: "pointer",
  },
  remove: {
    background: "#fee2e2",
    color: "#b91c1c",
    border: "none",
    padding: "10px",
    borderRadius: "7px",
    cursor: "pointer",
  },
  total: {
    textAlign: "right",
    fontSize: "22px",
    fontWeight: "bold",
    margin: "20px 0",
    color: "#0d9488",
  },
  message: {
    padding: "12px",
    background: "#e6f5f3",
    borderRadius: "8px",
    marginBottom: "20px",
  },
  invoice: {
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

export default Billing;
