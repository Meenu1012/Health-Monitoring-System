
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Patient = require("../models/Patient");
const { protect, authorize } = require("../middleware/authMiddleware");

const clinicalRoles = ["admin", "doctor", "nurse"];

// Allowed EHR sections and fields
const sectionFields = {
  medicalHistory: [
    "condition",
    "details",
    "diagnosedDate",
  ],
  allergies: [
    "name",
    "reaction",
    "severity",
    "notes",
  ],
  medications: [
    "name",
    "dosage",
    "frequency",
    "startDate",
    "endDate",
    "status",
  ],
  diagnoses: [
    "condition",
    "notes",
    "diagnosedBy",
    "date",
  ],
  treatmentPlans: [
    "title",
    "description",
    "status",
    "startDate",
    "endDate",
  ],
};

// GET: View a patient's EHR
router.get("/patient/:patientId", protect, async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient ID",
      });
    }

    const patient = await Patient.findById(patientId).select(
      "name age gender disease medicalHistory allergies medications diagnoses treatmentPlans"
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    const role = req.user.role || "patient";

    if (
      !clinicalRoles.includes(role) &&
      String(patient.linkedUser) !== String(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this patient's records",
      });
    }

    res.json({
      success: true,
      patient,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// POST: Add information to an EHR section
router.post(
  "/patient/:patientId/:section",
  protect,
  authorize(...clinicalRoles),
  async (req, res) => {
    try {
      const { patientId, section } = req.params;

      if (!mongoose.Types.ObjectId.isValid(patientId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid patient ID",
        });
      }

      if (!sectionFields[section]) {
        return res.status(400).json({
          success: false,
          message: "Invalid EHR section",
        });
      }

      const newItem = {};

      for (const field of sectionFields[section]) {
        if (req.body[field] !== undefined) {
          newItem[field] = req.body[field];
        }
      }

      const requiredFields = {
        medicalHistory: "condition",
        allergies: "name",
        medications: "name",
        diagnoses: "condition",
        treatmentPlans: "title",
      };

      const requiredField = requiredFields[section];

      if (
        !newItem[requiredField] ||
        !String(newItem[requiredField]).trim()
      ) {
        return res.status(400).json({
          success: false,
          message: `${requiredField} is required`,
        });
      }

      const patient = await Patient.findByIdAndUpdate(
        patientId,
        { $push: { [section]: newItem } },
        {
          new: true,
          runValidators: true,
        }
      ).select(
        "name age gender medicalHistory allergies medications diagnoses treatmentPlans"
      );

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found",
        });
      }

      res.status(201).json({
        success: true,
        message: "EHR information saved successfully",
        patient,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

module.exports = router;
