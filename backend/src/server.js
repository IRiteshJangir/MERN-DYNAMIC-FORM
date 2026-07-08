require("dotenv").config();

const cors = require("cors");
const express = require("express");
const morgan = require("morgan");
const { connectDatabase } = require("./config/db");

const formRoutes = require("./routes/forms");
const publicRoutes = require("./routes/public");
const responseRoutes = require("./routes/responses");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

app.get("/", (_req, res) => {
  res.json({ message: "Dynamic Forms API is running" });
});

app.use("/api/forms", formRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/responses", responseRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.status || 500).json({ message: error.message || "Internal server error" });
});

connectDatabase()
  .then(() => {
    app.listen(port, () => console.log(`API running on http://localhost:${port}`));
  })
  .catch((error) => {
    console.error("Could not start server", error);
    process.exit(1);
  });
