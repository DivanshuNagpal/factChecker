const express = require("express");
const { startFactCheck, getJobStatus } = require("../controllers/factcheck.controller");

const router = express.Router();

router.post("/", startFactCheck);
router.get("/:jobId", getJobStatus);

module.exports = router;