const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are a fact-checking engine. Given a single factual claim, use web
search to verify it against current, reliable sources. Then respond with ONLY a single
JSON object — no markdown fences, no other text — in exactly this shape:

{
  "verdict": "TRUE" | "FALSE" | "INSUFFICIENT",
  "confidence": <integer 0-100>,
  "reason": "<1-3 sentence explanation of what you found>",
  "sources": ["<url or source name>", ...]
}

Use "INSUFFICIENT" when reliable sources disagree, are unavailable, or the claim is
subjective/unfalsifiable. Keep "sources" to at most 4 items.`;

const VALID_VERDICTS = ["TRUE", "FALSE", "INSUFFICIENT"];

/**
 * Verifies one claim and returns an object matching the frontend's ResultCard
 * contract: { claim, verdict, confidence, reason, sources }.
 */
async function verifyClaim(claim) {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is not set. Add it to backend/.env.");
  }

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-5",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: `Claim: ${claim}` }],
      tools: [{ type: "web_search_20250305", name: "web_search" }],
    });

    const text = message.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n")
      .trim();

    const parsed = JSON.parse(extractJsonObject(text));

    return {
      claim,
      verdict: VALID_VERDICTS.includes(parsed.verdict) ? parsed.verdict : "INSUFFICIENT",
      confidence: clampConfidence(parsed.confidence),
      reason: typeof parsed.reason === "string" ? parsed.reason : "No explanation provided.",
      sources: Array.isArray(parsed.sources) ? parsed.sources.slice(0, 4) : [],
    };
  } catch (err) {
    // A single claim failing shouldn't take down the whole job — return an
    // INSUFFICIENT result for that claim instead of throwing.
    return {
      claim,
      verdict: "INSUFFICIENT",
      confidence: 0,
      reason: `Verification failed: ${err.message}`,
      sources: [],
    };
  }
}

function clampConfidence(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function extractJsonObject(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("could not find a JSON object in the model response");
  }
  return text.slice(start, end + 1);
}

module.exports = { verifyClaim };