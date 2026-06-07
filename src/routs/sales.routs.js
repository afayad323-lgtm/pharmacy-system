const express = require("express");
const router = express.Router();
const salesController = require("../controllers/sales.controller");
const allowRoles = require("../middlwares/role.middlware");
const authMiddlware = require("../middlwares/auth.middlware");

router.post(
  "/",
  authMiddlware,

  salesController.createSale,
);

router.get(
  "/",
  authMiddlware,
  allowRoles("admin"),
  salesController.getAllSales,
);

router.get(
  "/:id",
  authMiddlware,
  allowRoles("admin"),
  salesController.getSaleById,
);

router.get(
  "/user/:userId",
  authMiddlware,
  allowRoles("admin"),
  salesController.getSalesByUser,
);

module.exports = router;
