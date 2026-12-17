
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const ClinicalNote = require("../models/ClinicalNote");
const Patient = require("../models/Patient");
const { protect, authorize } = require("../middleware/authMiddleware");

const staffRoles = ["admin", "doctor", "nurse"];
const reviewerRoles = ["admin", "doctor"];

// CREATE CLINICAL NOTE
router.post(
  "/",
  protect,
  authorize(...staffRoles),
  async (req, res) => {
    try {
      const {
        patientId,
        symptoms,
        observations,
        assessment,
        followUpInstructions,
      } = req.body;

      if (
        !mongoose.Types.ObjectId.isValid(patientId) ||
        !symptoms?.trim() ||
        !assessment?.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid patient, symptoms and assessment are required.",
        });
      }

      const patient = await Patient.findById(patientId);

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found.",
        });
      }

      const note = await ClinicalNote.create({
        patient: patientId,
        doctor: req.user._id,
        symptoms,
        observations,
        assessment,
        followUpInstructions,
      });

      res.status(201).json({
        success: true,
        message: "Clinical note created successfully.",
        note,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Unable to create clinical note.",
      });
    }
  }
);

// VIEW CLINICAL NOTES
router.get("/", protect, async (req, res) => {
  try {
    const filter = {};

    if (!staffRoles.includes(req.user.role)) {
      const linkedPatients = await Patient.find({
        linkedUser: req.user._id,
      }).select("_id");

      filter.patient = {
        $in: linkedPatients.map((patient) => patient._id),
      };
    }

    const notes = await ClinicalNote.find(filter)
      .populate("patient", "name age gender")
      .populate("doctor", "name email")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      notes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch clinical notes.",
    });
  }
});

// REVIEW CLINICAL NOTE
router.put(
  "/:id/review",
  protect,
  authorize(...reviewerRoles),
  async (req, res) => {
    try {
      const { reviewStatus } = req.body;

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid clinical note ID.",
        });
      }

      if (!["Reviewed", "Approved"].includes(reviewStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid review status.",
        });
      }

      const note = await ClinicalNote.findById(req.params.id);

      if (!note) {
        return res.status(404).json({
          success: false,
          message: "Clinical note not found.",
        });
      }

      note.reviewStatus = reviewStatus;
      note.reviewedBy = req.user._id;
      note.reviewedAt = new Date();

      await note.save();

      res.json({
        success: true,
        message: "Clinical note review updated.",
        note,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Unable to update review.",
      });
    }
  }
);

module.exports = router;
