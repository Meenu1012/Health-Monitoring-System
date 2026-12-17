
const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");
const Health = require("../models/Health");
const Patient = require("../models/Patient");
const { protect, authorize } = require("../middleware/authMiddleware");

const staffRoles = ["admin", "doctor", "nurse", "receptionist"];

// ADD HEALTH DATA
router.post(
  "/add",
  protect,
  authorize("admin", "doctor", "nurse"),
  async (req, res) => {
    try {
      const { patient, ...readings } = req.body;

      if (!patient || !mongoose.Types.ObjectId.isValid(patient)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid patient",
        });
      }

      const existingPatient = await Patient.findById(patient);

      if (!existingPatient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found",
        });
      }

      const health = new Health({
        patient,
        ...readings,
      });

      await health.save();

      const savedHealth = await Health.findById(health._id)
        .populate("patient", "name age gender disease");

      res.status(201).json({
        success: true,
        message: "Health data saved successfully",
        health: savedHealth,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error saving health data",
        error: error.message,
      });
    }
  }
);

// GET ALL HEALTH DATA
router.get("/", protect, async (req, res) => {
  try {
    const role = req.user.role || "patient";
    let query = {};

    if (!staffRoles.includes(role)) {
      const linkedPatients = await Patient.find({
        linkedUser: req.user._id,
      }).select("_id");

      const patientIds = linkedPatients.map((item) => item._id);

      query = {
        patient: { $in: patientIds },
      };
    }

    const healthData = await Health.find(query)
      .populate("patient", "name age gender disease")
      .sort({ createdAt: -1 });

    res.json(healthData);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching health data",
      error: error.message,
    });
  }
});

// LINK AN EXISTING HEALTH RECORD TO A PATIENT
// ADMIN ONLY
router.patch(
  "/link/:recordId",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const { recordId } = req.params;
      const { patientId } = req.body;

      if (!mongoose.Types.ObjectId.isValid(recordId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid health record ID",
        });
      }

      if (!patientId || !mongoose.Types.ObjectId.isValid(patientId)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid patient",
        });
      }

      const healthRecord = await Health.findById(recordId);

      if (!healthRecord) {
        return res.status(404).json({
          success: false,
          message: "Health record not found",
        });
      }

      if (healthRecord.patient) {
        return res.status(409).json({
          success: false,
          message: "This health record is already linked to a patient",
        });
      }

      const patient = await Patient.findById(patientId);

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found",
        });
      }

      healthRecord.patient = patient._id;
      await healthRecord.save();

      const updatedRecord = await Health.findById(recordId)
        .populate("patient", "name age gender disease");

      res.json({
        success: true,
        message: "Patient linked successfully",
        health: updatedRecord,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error linking patient",
        error: error.message,
      });
    }
  }
);

// GET HEALTH DATA FOR ONE PATIENT
router.get("/patient/:patientId", protect, async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient ID",
      });
    }

    const role = req.user.role || "patient";
    const patient = await Patient.findById(patientId);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    if (
      !staffRoles.includes(role) &&
      (!patient.linkedUser ||
        patient.linkedUser.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this patient's records",
      });
    }

    const healthData = await Health.find({
      patient: patientId,
    })
      .populate("patient", "name age gender disease")
      .sort({ createdAt: -1 });

    res.json(healthData);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching patient health data",
      error: error.message,
    });
  }
});

module.exports = router;
