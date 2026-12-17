
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Billing = require("../models/Billing");
const Patient = require("../models/Patient");
const { protect, authorize } = require("../middleware/authMiddleware");

const staffRoles = ["admin", "doctor", "receptionist"];

// CREATE INVOICE
router.post(
  "/",
  protect,
  authorize(...staffRoles),
  async (req, res) => {
    try {
      const { patientId, items, dueDate, paymentMethod } = req.body;

      if (!mongoose.Types.ObjectId.isValid(patientId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid patient ID",
        });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one billing item is required",
        });
      }

      const patient = await Patient.findById(patientId);

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found",
        });
      }

      const validItems = items.map((item) => ({
        description: String(item.description || "").trim(),
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
      }));

      const invalidItem = validItems.some(
        (item) =>
          !item.description ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          !Number.isFinite(item.unitPrice) ||
          item.unitPrice < 0
      );

      if (invalidItem) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid billing items",
        });
      }

      const totalAmount = validItems.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0
      );

      const invoiceNumber =
        "CP-" + Date.now() + "-" +
        Math.floor(Math.random() * 1000);

      const invoice = await Billing.create({
        patient: patientId,
        invoiceNumber,
        items: validItems,
        totalAmount,
        dueDate: dueDate || undefined,
        paymentMethod: paymentMethod || "Other",
        createdBy: req.user._id,
      });

      res.status(201).json({
        success: true,
        message: "Invoice created successfully",
        invoice,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error creating invoice",
        error: error.message,
      });
    }
  }
);

// GET ALL INVOICES
router.get(
  "/",
  protect,
  authorize(...staffRoles),
  async (req, res) => {
    try {
      const invoices = await Billing.find()
        .populate("patient", "name phone")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        invoices,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error fetching invoices",
      });
    }
  }
);

// UPDATE PAYMENT STATUS
router.put(
  "/:id/payment",
  protect,
  authorize("admin", "receptionist"),
  async (req, res) => {
    try {
      const { paymentStatus } = req.body;

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid invoice ID",
        });
      }

      if (!["Pending", "Paid", "Overdue"].includes(paymentStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status",
        });
      }

      const invoice = await Billing.findByIdAndUpdate(
        req.params.id,
        { paymentStatus },
        { new: true, runValidators: true }
      );

      if (!invoice) {
        return res.status(404).json({
          success: false,
          message: "Invoice not found",
        });
      }

      res.json({
        success: true,
        message: "Payment status updated",
        invoice,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error updating payment status",
        error: error.message,
      });
    }
  }
);

module.exports = router;
