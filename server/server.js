
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import Routes
const patientRoutes = require("./routes/patientRoutes");
const userRoutes = require("./routes/userRoutes");
const healthRoutes = require("./routes/healthRoutes");
const ehrRoutes = require("./routes/ehrRoutes");
const clinicalNoteRoutes = require("./routes/clinicalNoteRoutes");
const billingRoutes = require("./routes/billingRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

// Use Routes
app.use("/api/patients", patientRoutes);
app.use("/api/users", userRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/ehr", ehrRoutes);
app.use("/api/clinical-notes", clinicalNoteRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/appointments", appointmentRoutes);

// Test Route
app.get("/", (req, res) => {
  res.send("CarePulse Health Monitoring System Backend Running");
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => {
    console.log("MongoDB Connection Error:", err.message);
  });

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
