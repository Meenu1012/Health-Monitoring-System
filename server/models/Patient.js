
const mongoose = require("mongoose");

const PatientSchema = new mongoose.Schema(
  {
    // Basic patient information
    name: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
      required: true,
    },
    gender: {
      type: String,
      required: true,
    },
    disease: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },

    // Linked patient login account
    linkedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Medical history
    medicalHistory: [
      {
        condition: { type: String, trim: true },
        details: { type: String, trim: true },
        diagnosedDate: { type: Date },
      },
    ],

    // Allergies
    allergies: [
      {
        name: { type: String, required: true, trim: true },
        reaction: { type: String, trim: true },
        severity: {
          type: String,
          enum: ["Mild", "Moderate", "Severe", "Unknown"],
          default: "Unknown",
        },
        notes: { type: String, trim: true },
      },
    ],

    // Current medications
    medications: [
      {
        name: { type: String, required: true, trim: true },
        dosage: { type: String, trim: true },
        frequency: { type: String, trim: true },
        startDate: { type: Date },
        endDate: { type: Date },
        status: {
          type: String,
          enum: ["Active", "Completed", "Stopped"],
          default: "Active",
        },
      },
    ],

    // Diagnoses
    diagnoses: [
      {
        condition: { type: String, required: true, trim: true },
        notes: { type: String, trim: true },
        diagnosedBy: { type: String, trim: true },
        date: { type: Date, default: Date.now },
      },
    ],

    // Treatment plans
    treatmentPlans: [
      {
        title: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
        status: {
          type: String,
          enum: ["Planned", "In Progress", "Completed"],
          default: "Planned",
        },
        startDate: { type: Date },
        endDate: { type: Date },
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Patient", PatientSchema);
