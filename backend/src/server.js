require("dotenv").config()

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const batteryRoutes = require("./routes/battery.routes");
const verifyRoutes = require("./routes/verify.routes");

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use("/battery", batteryRoutes);
app.use("/verify", verifyRoutes);

app.listen(4000, () =>
  console.log("Backend running on http://localhost:4000")
);
