const db = require("../config/db");

const getAllUsers = (req, res) => {
  const query = "SELECT * FROM users";

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Database error",
        error: err,
      });
    } else {
      res.status(200).json({
        message: "Users fetched successfully",
        data: results,
      });
    }
  });
};

const getUserById = (req, res) => {
  const { id } = req.params;
  const query = "SELECT * FROM users WHERE id = ?";

  db.query(query, [id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Database error",
        error: err,
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    } else {
      res.status(200).json({
        message: "User fetched successfully",
        data: { user: results[0] },
      });
    }
  });
};

const updateMe = (req, res) => {
  const userId = req.user.id;
  const { name, email, password } = req.body;

  const query = `
    UPDATE users 
    SET 
      name = COALESCE(?, name),
      email = COALESCE(?, email),
      password = COALESCE(?, password)
    WHERE id = ?
  `;

  db.query(query, [name, email, password, userId], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Database error",
        error: err,
      });
    }

    if (results.affectedRows === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User updated successfully",
    });
  });
};

const updateUserRole = (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  if (!role) {
    return res.status(400).json({
      message: "Role is required",
    });
  }

  const query = `
    UPDATE users 
    SET 
      role = COALESCE(?, role)
    WHERE id = ?
  `;
  db.query(query, [role, id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Database error",
        error: err,
      });
    }

    if (results.affectedRows === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User updated successfully",
    });
  });
};

const deleteUser = (req, res) => {
  const { id } = req.params;
  if (id == req.user.id) {
    return res.status(400).json({
      message: "You cannot delete your own account",
    });
  }
  const query = "DELETE FROM users WHERE id = ?";

  db.query(query, [id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Database error",
        error: err,
      });
    }

    if (results.affectedRows === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User deleted successfully",
    });
  });
};

module.exports = {
  getAllUsers,
  getUserById,
  updateMe,
  deleteUser,
  updateUserRole,
};
