const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboard.controllers");
const authMiddleware = require("../middlwares/auth.middlware");
const roleMiddleware = require("../middlwares/role.middlware");

router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  dashboardController.getDashboardStats,
);

module.exports = router;
