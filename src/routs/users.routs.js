const express = require("express");
const router = express.Router();
const userController = require("../controllers/users.controllers");
const authMiddleware = require("../middlwares/auth.middlware");
const allowRoles = require("../middlwares/role.middlware");

router.get(
  "/users",
  authMiddleware,
  allowRoles("admin"),
  userController.getAllUsers,
);
router.get(
  "/users/:id",
  authMiddleware,
  allowRoles("admin"),
  userController.getUserById,
);
router.patch("/users/me", authMiddleware, userController.updateMe);

router.patch(
  "/users/:id/role",
  authMiddleware,
  allowRoles("admin"),
  userController.updateUserRole,
);

router.delete(
  "/users/:id",
  authMiddleware,
  allowRoles("admin"),
  userController.deleteUser,
);

module.exports = router;
