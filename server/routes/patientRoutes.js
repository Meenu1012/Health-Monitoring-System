
const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");
const Patient = require("../models/Patient");
const Health = require("../models/Health");
const User = require("../models/User");
const { protect, authorize } = require("../middleware/authMiddleware");

const staffRoles = [
  "admin",
  "doctor",
  "nurse",
  "receptionist",
];

// ===============================
// ADD PATIENT
// ===============================
router.post(
  "/add",
  protect,
  authorize(...staffRoles),
  async (req, res) => {
    try {
      const { name, age, gender, disease, phone } = req.body;

      if (!name || !age || !gender || !disease || !phone) {
        return res.status(400).json({
          success: false,
          message: "Please provide all patient details.",
        });
      }

      const patient = new Patient({
        name,
        age,
        gender,
        disease,
        phone,
        createdBy: req.user._id,
      });

      await patient.save();

      res.status(201).json({
        success: true,
        message: "Patient added successfully",
        patient,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error adding patient",
        error: error.message,
      });
    }
  }
);

// ===============================
// LINK PATIENT TO LOGIN ACCOUNT
// ADMIN ONLY
// ===============================
router.post(
  "/link/:patientId",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const { patientId } = req.params;
      const { userId } = req.body;

      if (
        !mongoose.Types.ObjectId.isValid(patientId) ||
        !mongoose.Types.ObjectId.isValid(userId || "")
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid patient ID or user ID.",
        });
      }

      const patient = await Patient.findById(patientId);

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: "Patient record not found.",
        });
      }

      if (patient.linkedUser) {
        return res.status(409).json({
          success: false,
          message: "This patient is already linked to an account.",
        });
      }

      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User account not found.",
        });
      }

      if (user.role !== "patient") {
        return res.status(400).json({
          success: false,
          message: "Only patient accounts can be linked.",
        });
      }

      const existingLink = await Patient.findOne({
        linkedUser: userId,
      });

      if (existingLink) {
        return res.status(409).json({
          success: false,
          message: "This account is already linked to another patient.",
        });
      }

      const linkedPatient = await Patient.findOneAndUpdate(
        {
          _id: patientId,
          linkedUser: null,
        },
        {
          $set: {
            linkedUser: userId,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

      if (!linkedPatient) {
        return res.status(409).json({
          success: false,
          message: "Patient was linked by another request. Please check again.",
        });
      }

      res.json({
        success: true,
        message: "Patient account linked successfully.",
        patient: linkedPatient,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error linking patient account.",
        error: error.message,
      });
    }
  }
);

// ===============================
// GET PATIENTS
// Staff: All patients
// Patient: Own linked record only
// ===============================
router.get("/", protect, async (req, res) => {
  try {
    const role = req.user.role || "patient";

    let patients;

    if (staffRoles.includes(role)) {
      patients = await Patient.find().sort({ createdAt: -1 });
    } else {
      patients = await Patient.find({
        linkedUser: req.user._id,
      }).sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      patients,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching patients",
      error: error.message,
    });
  }
});

// ===============================
// UPDATE PATIENT
// ===============================
router.put(
  "/update/:id",
  protect,
  authorize("admin", "doctor", "nurse"),
  async (req, res) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid patient ID",
        });
      }

      const { name, age, gender, disease, phone } = req.body;

      const updatedPatient = await Patient.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            name,
            age,
            gender,
            disease,
            phone,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

      if (!updatedPatient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found",
        });
      }

      res.json({
        success: true,
        message: "Patient updated successfully",
        patient: updatedPatient,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error updating patient",
        error: error.message,
      });
    }
  }
);

// ===============================
// DELETE PATIENT
// ADMIN ONLY
// Prevent deletion if health records exist
// ===============================
router.delete(
  "/delete/:id",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid patient ID",
        });
      }

      const patient = await Patient.findById(req.params.id);

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found",
        });
      }

      const existingHealthRecord = await Health.exists({
        patient: req.params.id,
      });

      if (existingHealthRecord) {
        return res.status(409).json({
          success: false,
          message:
            "This patient has health records and cannot be deleted. Please preserve the patient's medical history.",
        });
      }

      await Patient.findByIdAndDelete(req.params.id);

      res.json({
        success: true,
        message: "Patient deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error deleting patient",
        error: error.message,
      });
    }
  }
);

module.exports = router;
