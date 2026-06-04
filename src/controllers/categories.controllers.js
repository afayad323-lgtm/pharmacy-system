const db = require("../config/db");
const asyncWrapper = require("../middlwares/asyncWrapper");
const ApiError = require("../utils/apiError");

const createCategory = asyncWrapper(async (req, res) => {
  const { name } = req.body;

  if (!name) {
    throw new ApiError(400, "Category name is required");
  }

  const [result] = await db.query("INSERT INTO categories (name) VALUES (?)", [
    name,
  ]);
  res.status(201).json({
    message: "Category created successfully",
    data: {
      category: {
        id: result.insertId,
        name,
      },
    },
  });
});

const getAllCategories = asyncWrapper(async (req, res) => {
  const [results] = await db.query("SELECT * FROM categories");
  if (results.length === 0) {
    throw new ApiError(404, "No categories found");
  }
  res.status(200).json({
    message: "Categories fetched successfully",
    data: { categories: results },
  });
});

const getCategoryById = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const [rows] = await db.query("SELECT * FROM categories WHERE id = ?", [id]);
  if (rows.length === 0) {
    throw new ApiError(404, "Category not found");
  }
  res.status(200).json({
    message: "Category fetched successfully",
    data: { category: rows[0] },
  });
});

const updateCategory = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  if (!name) {
    throw new ApiError(400, "Category name is required");
  }

  const [result] = await db.query(
    "UPDATE categories SET name = ? WHERE id = ?",
    [name, id],
  );

  if (result.affectedRows === 0) {
    throw new ApiError(404, "Category not found");
  }

  res.status(200).json({
    message: "Category updated successfully",
    data: {
      category: {
        id,
        name,
      },
    },
  });
});

const deleteCategory = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const [result] = await db.query("DELETE FROM categories WHERE id = ?", [id]);

  if (result.affectedRows === 0) {
    throw new ApiError(404, "Category not found");
  }

  res.status(200).json({
    message: "Category deleted successfully",
  });
});

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
