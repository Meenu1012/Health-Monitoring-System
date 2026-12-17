
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const User = require("../models/User");

const { protect, authorize } = require("../middleware/authMiddleware");

const staffRoles = ["admin", "doctor", "nurse", "receptionist"];

// CREATE APPOINTMENT
router.post(
  "/",
  protect,
  authorize(...staffRoles),
  async (req, res) => {
    try {
      const {
        patientId,
        doctorId,
        appointmentDate,
        appointmentTime,
        reason,
      } = req.body;

      if (
        !mongoose.Types.ObjectId.isValid(patientId) ||
        !mongoose.Types.ObjectId.isValid(doctorId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid patient or doctor ID",
        });
      }

      if (!appointmentDate || !appointmentTime || !reason?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Please provide all appointment details",
        });
      }

      const date = new Date(appointmentDate);

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid appointment date",
        });
      }

      const patient = await Patient.findById(patientId);
      const doctor = await User.findById(doctorId);

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found",
        });
      }

      if (!doctor || !["doctor", "admin"].includes(doctor.role)) {
        return res.status(404).json({
          success: false,
          message: "Valid doctor account not found",
        });
      }

      const appointment = await Appointment.create({
        patient: patientId,
        doctor: doctorId,
        appointmentDate: date,
        appointmentTime,
        reason: reason.trim(),
        createdBy: req.user._id,
      });

      res.status(201).json({
        success: true,
        message: "Appointment created successfully",
        appointment,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error creating appointment",
        error: error.message,
      });
    }
  }
);

// GET APPOINTMENTS
router.get("/", protect, async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "patient") {
      const patient = await Patient.findOne({
        linkedUser: req.user._id,
      });

      if (!patient) {
        return res.json({
          success: true,
          appointments: [],
        });
      }

      filter.patient = patient._id;
    } else {
      if (!staffRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      if (req.user.role === "doctor") {
        filter.doctor = req.user._id;
      }
    }

    const appointments = await Appointment.find(filter)
      .populate("patient", "name phone")
      .populate("doctor", "name email")
      .sort({ appointmentDate: 1 });

    res.json({
      success: true,
      appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching appointments",
    });
  }
});

// UPDATE APPOINTMENT STATUS
router.put(
  "/:id/status",
  protect,
  authorize("admin", "doctor", "receptionist"),
  async (req, res) => {
    try {
      const { status } = req.body;

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid appointment ID",
        });
      }

      if (!["Scheduled", "Completed", "Cancelled"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid appointment status",
        });
      }

      const filter = { _id: req.params.id };

      if (req.user.role === "doctor") {
        filter.doctor = req.user._id;
      }

      const appointment = await Appointment.findOneAndUpdate(
        filter,
        { status },
        { new: true, runValidators: true }
      );

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found",
        });
      }

      res.json({
        success: true,
        message: "Appointment status updated",
        appointment,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error updating appointment",
        error: error.message,
      });
    }
  }
);

module.exports = router;
