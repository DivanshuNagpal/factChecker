const fs = require("fs");

/**
 * Transcribes an audio file using OpenAI's hosted Whisper API.
 *
 * Assumption: using the hosted API (OPENAI_API_KEY) instead of running
 * whisper locally — it's one HTTP call vs. installing torch + model weights,
 * which is a lot heavier for a laptop-demoable MVP. If you'd rather run
 * Whisper locally (no OpenAI key needed), swap the body of this function for
 * a child_process call to `whisper` / `faster-whisper` and keep the same
 * (filePath) -> transcriptText signature.
 */
async function transcribeAudio(filePath) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set. Add it to backend/.env.");
  }

  const fileBuffer = fs.readFileSync(filePath);
  const form = new FormData();
  form.append("file", new Blob([fileBuffer]), "audio.mp3");
  form.append("model", "whisper-1");

  const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Whisper transcription failed (${response.status}): ${errText}`);
  }

  const data = await response.json();
  if (!data.text || !data.text.trim()) {
    throw new Error("Transcription returned empty text — the clip may have no speech.");
  }
  return data.text.trim();
}

module.exports = { transcribeAudio };