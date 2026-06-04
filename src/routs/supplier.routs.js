const express = require("express");
const router = express.Router();
const supplierController = require("../controllers/suppliers.controllers");
const authMiddleware = require("../middlwares/auth.middlware");
const allowRoles = require("../middlwares/role.middlware");

router.get("/", supplierController.getAllSuppliers);
router.get("/:id", supplierController.getSupplierById);
router.post(
  "/",
  authMiddleware,
  allowRoles("admin"),
  supplierController.createSupplier,
);
router.patch(
  "/:id",
  authMiddleware,
  allowRoles("admin"),
  supplierController.updateSupplier,
);
router.delete(
  "/:id",
  authMiddleware,
  allowRoles("admin"),
  supplierController.deleteSupplier,
);

module.exports = router;
