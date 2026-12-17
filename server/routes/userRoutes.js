
const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { protect, authorize } = require("../middleware/authMiddleware");

// ===============================
// REGISTER USER
// ===============================
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters",
      });
    }

    const existingUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists. Please login.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    });

    await newUser.save();

    return res.status(201).json({
      success: true,
      message: "Registration successful",
    });
  } catch (error) {
    console.error("REGISTRATION ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
});

// ===============================
// LOGIN USER
// ===============================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in .env file");
    }

    const userRole = user.role || "patient";

    const token = jwt.sign(
      {
        id: user._id,
        role: userRole,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: userRole,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
});

// ===============================
// GET DOCTORS FOR APPOINTMENTS
// ===============================
router.get(
  "/doctors",
  protect,
  authorize("admin", "doctor", "nurse", "receptionist"),
  async (req, res) => {
    try {
      const doctors = await User.find({
        role: "doctor",
      }).select("name email role");

      return res.status(200).json({
        success: true,
        users: doctors,
      });
    } catch (error) {
      console.error("DOCTOR LIST ERROR:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to load doctors",
      });
    }
  }
);

// =====================================
// ADMIN: GET ALL USERS
// =====================================
router.get(
  "/",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const users = await User.find({})
        .select("-password")
        .sort({ name: 1 });

      return res.status(200).json({
        success: true,
        count: users.length,
        users,
      });
    } catch (error) {
      console.error("ADMIN USERS ERROR:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to load users",
      });
    }
  }
);

// =====================================
// ADMIN: UPDATE USER ROLE
// =====================================
router.patch(
  "/:id/role",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { role } = req.body;

      const allowedRoles = [
        "admin",
        "doctor",
        "nurse",
        "receptionist",
        "patient",
      ];

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user ID",
        });
      }

      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user role",
        });
      }

      if (req.user._id.toString() === id) {
        return res.status(400).json({
          success: false,
          message: "You cannot change your own role",
        });
      }

      const targetUser = await User.findById(id);

      if (!targetUser) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      if (targetUser.role === "admin" && role !== "admin") {
        const adminCount = await User.countDocuments({
          role: "admin",
        });

        if (adminCount <= 1) {
          return res.status(400).json({
            success: false,
            message: "The last admin cannot be demoted",
          });
        }
      }

      targetUser.role = role;
      await targetUser.save();

      return res.status(200).json({
        success: true,
        message: "User role updated successfully",
        user: {
          id: targetUser._id,
          name: targetUser.name,
          email: targetUser.email,
          role: targetUser.role,
        },
      });
    } catch (error) {
      console.error("UPDATE USER ROLE ERROR:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to update user role",
      });
    }
  }
);

module.exports = router;
