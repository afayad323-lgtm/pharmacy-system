const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categories.controllers");
const authMiddleware = require("../middlwares/auth.middlware");
const allowRoles = require("../middlwares/role.middlware");

router.get("/", categoryController.getAllCategories);
router.get("/:id", categoryController.getCategoryById);
router.post(
  "/",
  authMiddleware,
  allowRoles("admin"),
  categoryController.createCategory,
);
router.patch(
  "/:id",
  authMiddleware,
  allowRoles("admin"),
  categoryController.updateCategory,
);
router.delete(
  "/:id",
  authMiddleware,
  allowRoles("admin"),
  categoryController.deleteCategory,
);

module.exports = router;
