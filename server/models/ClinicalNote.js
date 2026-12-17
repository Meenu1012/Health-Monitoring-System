
const mongoose = require("mongoose");

const ClinicalNoteSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    symptoms: {
      type: String,
      required: true,
      trim: true,
    },

    observations: {
      type: String,
      trim: true,
      default: "",
    },

    assessment: {
      type: String,
      required: true,
      trim: true,
    },

    followUpInstructions: {
      type: String,
      trim: true,
      default: "",
    },

    reviewStatus: {
      type: String,
      enum: ["Pending", "Reviewed", "Approved"],
      default: "Pending",
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ClinicalNote", ClinicalNoteSchema);
