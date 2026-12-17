
const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const mongoose = require("mongoose");
const User = require("./models/User");

async function promoteDoctor() {
  try {
    const email = process.argv[2];

    if (!email) {
      console.log("Please provide the registered user's email.");
      process.exit(1);
    }

    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing in server/.env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      console.log("User not found. Register the account first.");
      return;
    }

    user.role = "doctor";
    await user.save();

    console.log("Doctor role assigned successfully!");
    console.log("Name:", user.name);
    console.log("Email:", user.email);
    console.log("Role:", user.role);
  } catch (error) {
    console.error("ERROR:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

promoteDoctor();
