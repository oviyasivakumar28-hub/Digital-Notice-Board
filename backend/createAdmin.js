const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const User = require("./models/User");

async function createAdmin() {
    try {
        const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!MONGO_URI || !ADMIN_NAME || !ADMIN_EMAIL ||
            !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 6) {
            throw new Error("Invalid admin details in .env");
        }

        await mongoose.connect(MONGO_URI);

        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

        let admin = await User.findOne({
            email: ADMIN_EMAIL.toLowerCase()
        });

        if (admin) {
            admin.name = ADMIN_NAME;
            admin.password = hashedPassword;
            admin.role = "admin";

            await admin.save();

            console.log("Admin password updated successfully!");
        } else {
            await User.create({
                name: ADMIN_NAME,
                email: ADMIN_EMAIL,
                password: hashedPassword,
                role: "admin"
            });

            console.log("Admin account created successfully!");
        }

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();