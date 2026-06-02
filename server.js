require("dotenv").config();
const app = require("./src/app");
require("./src/config/db");

const port = process.env.PORT;

app.listen(port, () => {
  console.log("server connected");
});
