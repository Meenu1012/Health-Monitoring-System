
const mongoose = require("mongoose");
const readline = require("readline");
const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const User = require("./models/User");

const email = process.argv[2];

if (!email) {
  console.log("Usage: node promoteAdmin.js your-email");
  process.exit(1);
}

async function main() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      console.log("Account not found. Register first.");
      return;
    }

    console.log("Account:", user.email);
    console.log("Current role:", user.role || "patient");

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    rl.question("Type MAKE ADMIN to confirm: ", async (answer) => {
      try {
        if (answer !== "MAKE ADMIN") {
          console.log("Cancelled.");
          return;
        }

        user.role = "admin";
        await user.save();

        console.log("Administrator role assigned successfully.");
        console.log("Log out and log in again.");
      } catch (error) {
        console.error(error.message);
      } finally {
        rl.close();
        await mongoose.disconnect();
      }
    });
  } catch (error) {
    console.error("Error:", error.message);
    await mongoose.disconnect().catch(() => {});
  }
}

main();
