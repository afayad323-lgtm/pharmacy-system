const db = require("../config/db");
const asyncWrapper = require("../middlwares/asyncWrapper");
const ApiError = require("../utils/apiError");

const createSupplier = asyncWrapper(async (req, res) => {
  const { name, phone, address } = req.body;

  if (!name || !phone || !address) {
    throw new ApiError(400, "All fields are required");
  }

  const [result] = await db.query(
    "INSERT INTO suppliers (name , phone , address) VALUES (?,?,?)",
    [name, phone, address],
  );
  res
    .status(201)
    .json({
      status: "success",
      message: "Supplier created successfully",
      data: { supplierId: result.insertId },
    });
});

const getAllSuppliers = asyncWrapper(async (req, res) => {
  const [results] = await db.query("SELECT * FROM suppliers");
  res
    .status(200)
    .json({
      status: "success",
      message: "Suppliers retrieved successfully",
      data: { suppliers: results },
    });
});

const getSupplierById = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const [rows] = await db.query("SELECT * FROM suppliers WHERE id = ?", [id]);
  if (rows.length === 0) {
    throw new ApiError(404, "Supplier not found");
  }
  res
    .status(200)
    .json({
      status: "success",
      message: "Supplier retrieved successfully",
      data: { supplier: rows[0] },
    });
});

const updateSupplier = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const { name, phone, address } = req.body;
  if (!name && !phone && !address) {
    throw new ApiError(400, "At least one field is required");
  }

  const [result] = await db.query(
    "UPDATE suppliers SET name = COALESCE(?, name) , phone = COALESCE(?, phone) , address = COALESCE(?, address) WHERE id = ?",
    [name, phone, address, id],
  );
  if (result.affectedRows === 0) {
    throw new ApiError(404, "Supplier not found");
  }
  res
    .status(200)
    .json({ status: "success", message: "Supplier updated successfully" });
});

const deleteSupplier = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const [result] = await db.query("DELETE FROM suppliers WHERE id = ?", [id]);
  if (result.affectedRows === 0) {
    throw new ApiError(404, "Supplier not found");
  }
  res
    .status(200)
    .json({ status: "success", message: "Supplier deleted successfully" });
});

module.exports = {
  createSupplier,
  getAllSuppliers,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
};
