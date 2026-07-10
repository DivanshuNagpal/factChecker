require("dotenv").config();
const express = require("express");
const cors = require("cors");
const factCheckRoutes = require("./routes/factcheck.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    status: "success",
    message: "FactChecker Backend Running",
  });
});

app.use("/api/factcheck", factCheckRoutes);

// Fallback error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ status: "error", message: err.message || "Internal Server Error" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});