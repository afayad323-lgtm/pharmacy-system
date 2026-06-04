const db = require("../config/db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const asyncWrapper = require("../middlwares/asyncWrapper");
const ApiError = require("../utils/apiError");

const register = asyncWrapper(async (req, res) => {
  const { name, email, password, role } = req.body;
  const userRole = role || "pharmacist";

  const [users] = await db.query("SELECT * FROM users WHERE email = ?", [
    email,
  ]);

  if (users.length > 0) {
    throw new ApiError(409, "Email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const [result] = await db.query(
    "INSERT INTO users (name , email , password , role) VALUES (?,?,?,?)",
    [name, email, hashedPassword, userRole],
  );

  const newUser = {
    id: result.insertId,
    name,
    email,
    role: userRole,
  };

  res.status(201).json({
    message: "User registered successfully",
    data: { user: newUser },
  });
});

const login = asyncWrapper(async (req, res) => {
  const { email, password } = req.body;

  const [users] = await db.query("SELECT * FROM users WHERE email = ?", [
    email,
  ]);

  if (users.length === 0) {
    throw new ApiError(401, "Invalid email or password");
  }
  const user = users[0];

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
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

module.exports = {
  register,
  login,
};
