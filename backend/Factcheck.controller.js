const { randomUUID } = require("crypto");
const { createJob, getJob } = require("../jobs/jobStore");
const { processFactCheckJob } = require("../jobs/jobProcessor");

function isValidUrl(url) {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname.includes("youtube.com") ||
      parsed.hostname.includes("youtu.be") ||
      parsed.hostname.includes("instagram.com")
    );
  } catch {
    return false;
  }
}

// POST /api/factcheck  { url }  -> 202 { jobId }
async function startFactCheck(req, res) {
  const { url } = req.body || {};

  if (!url || !isValidUrl(url)) {
    return res.status(400).json({
      status: "error",
      message: "Please provide a valid YouTube or Instagram URL.",
    });
  }

  const jobId = randomUUID();
  createJob(jobId, url);

  // Fire-and-forget: the client polls GET /api/factcheck/:jobId for progress.
  processFactCheckJob(jobId, url).catch((err) => {
    console.error(`Unhandled error in job ${jobId}:`, err);
  });

  res.status(202).json({ status: "success", jobId });
}

// GET /api/factcheck/:jobId -> job status + results once done
function getJobStatus(req, res) {
  const job = getJob(req.params.jobId);
  if (!job) {
    return res.status(404).json({ status: "error", message: "Job not found." });
  }
  res.json({ status: "success", job });
}

module.exports = { startFactCheck, getJobStatus };