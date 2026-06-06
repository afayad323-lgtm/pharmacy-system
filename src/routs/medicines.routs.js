const express = require("express");
const router = express.Router();
const medicinesController = require("../controllers/medicines.controllers");
const allowRoles = require("../middlwares/role.middlware");
const authMiddlware = require("../middlwares/auth.middlware");

router.get(
  "/lowStock",
  authMiddlware,
  allowRoles("admin"),
  medicinesController.getLowStockMedicines,
);
router.get(
  "/expiry",
  authMiddlware,
  allowRoles("admin"),
  medicinesController.getExpiringMedicines,
);

router.post(
  "/",
  authMiddlware,
  allowRoles("admin"),
  medicinesController.createMedicine,
);
router.get("/", authMiddlware, medicinesController.getAllMedicines);
router.get("/:id", authMiddlware, medicinesController.getMedicineById);
router.patch(
  "/:id",
  authMiddlware,
  allowRoles("admin"),
  medicinesController.updateMedicine,
);
router.delete(
  "/:id",
  authMiddlware,
  allowRoles("admin"),
  medicinesController.deleteMedicine,
);

router.patch(
  "/:id/decrease",
  authMiddlware,
  allowRoles("admin"),
  medicinesController.decreaseStock,
);
router.patch(
  "/:id/increase",
  authMiddlware,
  allowRoles("admin"),
  medicinesController.increaseStock,
);

module.exports = router;
