
const express = require("express");
const Category = require("../models/Category");

const router = express.Router();

// 1. GET ALL CATEGORIES
router.get("/", async (req, res) => {
    try {
        const categories = await Category.find().sort({
            createdAt: -1
        });

        res.json({
            success: true,
            count: categories.length,
            data: categories
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 2. CREATE CATEGORY
router.post("/", async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({
                message: "Category name is required"
            });
        }

        const category = await Category.create({
            name,
            description
        });

        res.status(201).json({
            message: "Category created successfully",
            data: category
        });

    } catch (error) {
        res.status(400).json({
            message: error.code === 11000
                ? "Category already exists"
                : error.message
        });
    }
});

// 3. UPDATE CATEGORY
router.put("/:id", async (req, res) => {
    try {
        const category = await Category.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json({
            message: "Category updated successfully",
            data: category
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 4. DELETE CATEGORY
router.delete("/:id", async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(
            req.params.id
        );

        if (!category) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json({
            message: "Category deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid category ID"
        });
    }
});

module.exports = router;
