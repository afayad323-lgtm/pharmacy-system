const db = require("../config/db");
const bcrypt = require("bcrypt");
const asyncWrapper = require("../middlwares/asyncWrapper");
const ApiError = require("../utils/apiError");

const getAllUsers = asyncWrapper(async (req, res) => {
  const [users] = await db.query("SELECT id, name, email, role FROM users");
  if (users.length === 0) {
    throw new ApiError(404, "No users found");
  }
  res.status(200).json({
    message: "Users fetched successfully",
    data: { users },
  });
});

const getUserById = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const [results] = await db.query(
    "SELECT id, name, email, role FROM users WHERE id = ?",
    [id],
  );

  if (results.length === 0) {
    throw new ApiError(404, "User not found");
  } else {
    res.status(200).json({
      message: "User fetched successfully",
      data: { user: results[0] },
    });
  }
});

const updateMe = asyncWrapper(async (req, res) => {
  const userId = req.user.id;
  const { name, email, password } = req.body;
  let hashedPassword = null;

  if (password) {
    hashedPassword = bcrypt.hashSync(password, 10);
  }

  const [results] = await db.query(
    "UPDATE users SET name = COALESCE(?, name), email = COALESCE(?, email), password = COALESCE(?, password) WHERE id = ?",
    [name, email, hashedPassword, userId],
  );

  if (results.affectedRows === 0) {
    throw new ApiError(404, "User not found");
  }

  res.status(200).json({
    message: "User updated successfully",
  });
});

const updateUserRole = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  if (!role) {
    throw new ApiError(400, "Role is required");
  }

  const [results] = await db.query("UPDATE users SET role = ? WHERE id = ?", [
    role,
    id,
  ]);

  if (results.affectedRows === 0) {
    throw new ApiError(404, "User not found");
  }

  res.status(200).json({
    message: "User updated successfully",
  });
});

const deleteUser = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  if (id == req.user.id) {
    throw new ApiError(400, "You cannot delete your own account");
  }
  const [results] = await db.query("DELETE FROM users WHERE id = ?", [id]);

  if (results.affectedRows === 0) {
    throw new ApiError(404, "User not found");
  }

  res.status(200).json({
    message: "User deleted successfully",
  });
});

module.exports = {
  getAllUsers,
  getUserById,
  updateMe,
  deleteUser,
  updateUserRole,
};
