const express = require("express");
const router = express.Router();
const userController = require("../controllers/users.controllers");
const authMiddleware = require("../middlwares/auth.middlware");
const allowRoles = require("../middlwares/role.middlware");

router.get(
  "/",
  authMiddleware,
  allowRoles("admin"),
  userController.getAllUsers,
);
router.get(
  "/:id",
  authMiddleware,
  allowRoles("admin"),
  userController.getUserById,
);
router.patch("/me", authMiddleware, userController.updateMe);

router.patch(
  "/:id/role",
  authMiddleware,
  allowRoles("admin"),
  userController.updateUserRole,
);

router.delete(
  "/:id",
  authMiddleware,
  allowRoles("admin"),
  userController.deleteUser,
);

module.exports = router;
