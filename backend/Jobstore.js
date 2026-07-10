// Simple in-memory job store. No database for the MVP — jobs live only as
// long as the process runs, which is fine for a single-instance demo/hackathon build.
const jobs = new Map();

function createJob(jobId, url) {
  const job = {
    jobId,
    url,
    status: "pending", // pending -> downloading -> transcribing -> extracting_claims -> verifying -> done -> error
    step: "Queued",
    progress: 0,
    results: null,
    error: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  jobs.set(jobId, job);
  return job;
}

function updateJob(jobId, updates) {
  const job = jobs.get(jobId);
  if (!job) return null;
  Object.assign(job, updates, { updatedAt: Date.now() });
  return job;
}

function getJob(jobId) {
  return jobs.get(jobId) || null;
}

// Sweep old jobs so memory doesn't grow unbounded on a long-running process.
setInterval(() => {
  const cutoff = Date.now() - 60 * 60 * 1000; // 1 hour
  for (const [id, job] of jobs) {
    if (job.updatedAt < cutoff) jobs.delete(id);
  }
}, 15 * 60 * 1000).unref();

module.exports = { createJob, updateJob, getJob };