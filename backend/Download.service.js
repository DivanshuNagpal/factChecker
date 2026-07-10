const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");
const os = require("os");

const TMP_DIR = path.join(os.tmpdir(), "factchecker");
if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true });

/**
 * Downloads just the audio track for a YouTube/Instagram URL using yt-dlp
 * and converts it to mp3. Requires yt-dlp (and ffmpeg) to be installed and
 * on PATH — see backend/README.md.
 */
function downloadAudio(url, jobId) {
  return new Promise((resolve, reject) => {
    const outputTemplate = path.join(TMP_DIR, `${jobId}.%(ext)s`);

    const args = [
      url,
      "-x",
      "--audio-format",
      "mp3",
      "--audio-quality",
      "5",
      "--max-filesize",
      "50M",
      "--no-playlist",
      "-o",
      outputTemplate,
    ];

    execFile(
      "yt-dlp",
      args,
      { timeout: 5 * 60 * 1000 },
      (error, _stdout, stderr) => {
        if (error) {
          if (error.code === "ENOENT") {
            return reject(
              new Error(
                "yt-dlp is not installed or not on PATH. See backend/README.md for setup."
              )
            );
          }
          return reject(new Error(`yt-dlp failed: ${stderr || error.message}`));
        }
        const expected = outputTemplate.replace("%(ext)s", "mp3");
        if (!fs.existsSync(expected)) {
          return reject(new Error("yt-dlp did not produce an audio file."));
        }
        resolve(expected);
      }
    );
  });
}

function cleanupFile(filePath) {
  if (!filePath) return;
  fs.unlink(filePath, () => {});
}

module.exports = { downloadAudio, cleanupFile };