
const express = require("express");
const Notice = require("../models/Notice");

const router = express.Router();

// 1. GET ALL NOTICES
router.get("/", async (req, res) => {
    try {
        const notices = await Notice.find().sort({
            createdAt: -1
        });

        res.json({
            success: true,
            count: notices.length,
            data: notices
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 2. GET SINGLE NOTICE
router.get("/:id", async (req, res) => {
    try {
        const notice = await Notice.findById(req.params.id);

        if (!notice) {
            return res.status(404).json({
                message: "Notice not found"
            });
        }

        res.json(notice);

    } catch (error) {
        res.status(400).json({
            message: "Invalid notice ID"
        });
    }
});

// 3. CREATE NOTICE
router.post("/", async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            publishDate,
            expiryDate
        } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({
                message: "Title, description and category are required"
            });
        }

        const notice = await Notice.create({
            title,
            description,
            category,
            publishDate,
            expiryDate
        });

        res.status(201).json({
            message: "Notice created successfully",
            data: notice
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 4. UPDATE NOTICE
router.put("/:id", async (req, res) => {
    try {
        const notice = await Notice.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!notice) {
            return res.status(404).json({
                message: "Notice not found"
            });
        }

        res.json({
            message: "Notice updated successfully",
            data: notice
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 5. DELETE NOTICE
router.delete("/:id", async (req, res) => {
    try {
        const notice = await Notice.findByIdAndDelete(
            req.params.id
        );

        if (!notice) {
            return res.status(404).json({
                message: "Notice not found"
            });
        }

        res.json({
            message: "Notice deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid notice ID"
        });
    }
});

module.exports = router;
