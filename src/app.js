const express = require("express");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());
const userRouts = require("./routs/users.routs");
const authRouts = require("./routs/auth.routs");
const categoryRouts = require("./routs/category.routs");
const supplierRouts = require("./routs/supplier.routs");
const medicineRouts = require("./routs/medicines.routs");
const salesRouts = require("./routs/sales.routs");
const dashRouts = require("./routs/dashboard.routs");
const errorHandler = require("./middlwares/error.middlware");

app.use("/api", authRouts);

app.use("/api/users", userRouts);
app.use("/api/suppliers", supplierRouts);
app.use("/api/categories", categoryRouts);
app.use("/api/medicines", medicineRouts);
app.use("/api/sales", salesRouts);
app.use("/api/dash", dashRouts);

app.use(errorHandler);

module.exports = app;
