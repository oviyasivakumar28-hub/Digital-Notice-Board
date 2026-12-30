
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

// Import routes
const authRoutes = require("./routes/auth");
const noticeRoutes = require("./routes/notices");
const categoryRoutes = require("./routes/categories");

const app = express();

app.use(cors());
app.use(express.json());

// Authentication API
app.use("/api/auth", authRoutes);

// Notice Management API
app.use("/api/notices", noticeRoutes);

// Category Management API
app.use("/api/categories", categoryRoutes);

// Upload folder
app.use("/uploads", express.static(
    path.join(__dirname, "uploads")
));

// Home route
app.get("/", (req, res) => {
    res.send("Digital Notice Board API Running");
});

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB Connected");

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
})
.catch((err) => {
    console.log("Database Error:", err.message);
});
