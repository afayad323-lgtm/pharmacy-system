const db = require("../config/db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const register = (req, res) => {
  const { name, email, password, role } = req.body;
  const userRole = role || "cashier";

  const checkEmailQuery = "SELECT id FROM users WHERE email = ?";

  db.query(checkEmailQuery, [email], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Database error",
        error: err,
      });
    }

    if (result.length > 0) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    const query =
      "INSERT INTO users (name , email , password , role) VALUES (?,?,?,?)";

    const hashedPassword = bcrypt.hashSync(password, 10);

    db.query(query, [name, email, hashedPassword, userRole], (err, results) => {
      if (err) {
        return res.status(500).json({
          message: "Database error",
          error: err,
        });
      }

      return res.status(201).json({
        message: "User created successfully",
        userId: results.insertId,
      });
    });
  });
};

const login = (req, res) => {
  const { email, password } = req.body;

  const query = "SELECT * FROM users WHERE email = ?";

  db.query(query, [email], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Database error",
        error: err,
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }
    const user = results[0];

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: process.env.JWT_EXPIRES_IN },
    );

    res.status(200).json({
      message: "Login successful",
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      token,
    });
  });
};

module.exports = {
  register,
  login,
};
