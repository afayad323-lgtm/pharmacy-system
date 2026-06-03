const express = require("express");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());
const userRouts = require("./routs/users.routs");
const authRouts = require("./routs/auth.routs");

app.use("/api", authRouts);

app.use("/api", userRouts);

app.get("/", (req, res) => {
  res.send("Welcome to the pharmacy system API");
});
module.exports = app;
