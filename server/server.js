
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ===============================
// MIDDLEWARE
// ===============================
app.use(cors());
app.use(express.json());

// ===============================
// IMPORT ROUTES
// ===============================
const patientRoutes = require("./routes/patientRoutes");
const userRoutes = require("./routes/userRoutes");
const healthRoutes = require("./routes/healthRoutes");
const ehrRoutes = require("./routes/ehrRoutes");
const clinicalNoteRoutes = require("./routes/clinicalNoteRoutes");
const billingRoutes = require("./routes/billingRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

// ===============================
// USE ROUTES
// ===============================
app.use("/api/patients", patientRoutes);
app.use("/api/users", userRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/ehr", ehrRoutes);
app.use("/api/clinical-notes", clinicalNoteRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/appointments", appointmentRoutes);

// ===============================
// TEST ROUTE
// ===============================
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CarePulse Health Monitoring System Backend Running",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected",
  });
});

// ===============================
// MONGODB CONNECTION & SERVER START
// ===============================
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing in environment variables");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log("MongoDB Connected Successfully");

    // Monitor MongoDB connection
    mongoose.connection.on("disconnected", () => {
      console.log("MongoDB Disconnected");
    });

    mongoose.connection.on("error", (error) => {
      console.error("MongoDB Runtime Error:", error.message);
    });

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("SERVER START ERROR:", error.message);
    process.exit(1);
  }
}

startServer();
