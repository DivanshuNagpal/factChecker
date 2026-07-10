const { updateJob } = require("./jobStore");
const { downloadAudio, cleanupFile } = require("../services/download.service");
const { transcribeAudio } = require("../services/transcribe.service");
const { extractClaims } = require("../services/claims.service");
const { verifyClaim } = require("../services/verify.service");

/**
 * Runs the full download -> transcribe -> extract claims -> verify pipeline
 * for a job, updating jobStore as it goes so the frontend can poll progress.
 * Intentionally fire-and-forget from the controller: yt-dlp + Whisper + a
 * handful of Claude calls easily take 30s-2min+, too long for one HTTP request.
 */
async function processFactCheckJob(jobId, url) {
  let audioPath;
  try {
    updateJob(jobId, { status: "downloading", step: "Downloading audio...", progress: 10 });
    audioPath = await downloadAudio(url, jobId);

    updateJob(jobId, { status: "transcribing", step: "Transcribing speech...", progress: 30 });
    const transcript = await transcribeAudio(audioPath);

    updateJob(jobId, { status: "extracting_claims", step: "Extracting claims...", progress: 55 });
    const claims = await extractClaims(transcript);

    if (claims.length === 0) {
      updateJob(jobId, {
        status: "done",
        step: "Done — no checkable claims found",
        progress: 100,
        results: [],
      });
      return;
    }

    updateJob(jobId, {
      status: "verifying",
      step: `Fact-checking ${claims.length} claim(s)...`,
      progress: 70,
    });

    const results = [];
    for (let i = 0; i < claims.length; i++) {
      const verdict = await verifyClaim(claims[i]);
      results.push(verdict);
      updateJob(jobId, { progress: 70 + Math.round(((i + 1) / claims.length) * 25) });
    }

    updateJob(jobId, { status: "done", step: "Done", progress: 100, results });
  } catch (err) {
    console.error(`[job ${jobId}] failed:`, err);
    updateJob(jobId, {
      status: "error",
      step: "Failed",
      progress: 100,
      error: err.message || "Unknown error",
    });
  } finally {
    cleanupFile(audioPath);
  }
}

module.exports = { processFactCheckJob };