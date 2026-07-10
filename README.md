# factChecker backend

Express backend for the factChecker pipeline:

`video/audio URL → yt-dlp (audio) → Whisper (transcript) → Claude (extract claims) → Claude + web search (verify each claim) → verdict JSON`

No database — jobs are held in memory for the life of the process, which is fine for a single-instance MVP.

## System requirements

Two things need to be installed on the machine (not npm packages):

- **yt-dlp** — `pip install yt-dlp` or `brew install yt-dlp`
- **ffmpeg** — required by yt-dlp to extract/convert audio — `brew install ffmpeg` / `apt install ffmpeg`

## Setup

```bash
cd backend
npm install
cp .env.example .env   # then fill in ANTHROPIC_API_KEY and OPENAI_API_KEY
npm run dev             # nodemon, or `npm start` for plain node
```

Server runs on `http://localhost:5000` by default.

## API

### `POST /api/factcheck`

Starts a fact-check job for a YouTube or Instagram URL. Returns immediately — the
actual pipeline (download → transcribe → extract → verify) runs in the background
because it easily takes 30s–2min+, too long for one HTTP request.

```
POST /api/factcheck
Content-Type: application/json

{ "url": "https://www.youtube.com/watch?v=..." }
```

Response `202`:
```json
{ "status": "success", "jobId": "b3f1..." }
```

### `GET /api/factcheck/:jobId`

Poll this for progress. `job.status` moves through:
`pending → downloading → transcribing → extracting_claims → verifying → done` (or `error`).

```json
{
  "status": "success",
  "job": {
    "jobId": "b3f1...",
    "status": "verifying",
    "step": "Fact-checking 3 claim(s)...",
    "progress": 78,
    "results": null,
    "error": null
  }
}
```

Once `status` is `"done"`, `results` is an array shaped for the frontend's `ResultCard`:

```json
{
  "claim": "The Great Wall of China is visible from space with the naked eye.",
  "verdict": "FALSE",
  "confidence": 92,
  "reason": "NASA and multiple astronauts have stated it is not visible to the naked eye from orbit.",
  "sources": ["nasa.gov", "..."]
}
```

`verdict` is one of `TRUE`, `FALSE`, `INSUFFICIENT`.

## Notes / things you'll likely want to change

- **Transcription** currently calls OpenAI's hosted Whisper API (needs `OPENAI_API_KEY`) rather
  than running Whisper locally — much lighter than installing torch + model weights for a
  laptop-demoable MVP. If you'd rather go fully local/free, swap the body of
  `services/transcribe.service.js` for a `child_process` call to `whisper`/`faster-whisper` —
  the function signature (`filePath -> transcriptText`) stays the same, nothing else changes.
- Claim extraction is capped at 8 claims per video (`MAX_CLAIMS` in `services/claims.service.js`)
  to keep verification time/cost bounded — each claim costs one Claude call with web search.
- Job state is in-memory (`jobs/jobStore.js`) — restarting the server drops in-flight jobs. Fine
  for now; swap in Redis/a DB if you need it to survive restarts or scale beyond one instance.