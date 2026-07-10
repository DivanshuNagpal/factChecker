const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are a claim extraction engine for a fact-checking pipeline.
Read the transcript and extract only distinct, objectively checkable factual claims —
statements presented as fact that could be verified true or false. Skip opinions, jokes,
predictions, and rhetorical questions. Merge near-duplicate claims.
Respond with ONLY a JSON array of strings, nothing else. If there are no checkable
claims, respond with [].`;

// Cap how many claims we verify per video, since each one costs a Claude call.
const MAX_CLAIMS = 8;

async function extractClaims(transcript) {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is not set. Add it to backend/.env.");
  }

  const message = await client.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: transcript.slice(0, 12000) }],
  });

  const text = message.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();

  const claims = JSON.parse(extractJsonArray(text));
  if (!Array.isArray(claims)) {
    throw new Error("Claim extraction did not return a JSON array.");
  }

  return claims
    .filter((c) => typeof c === "string" && c.trim().length > 0)
    .slice(0, MAX_CLAIMS);
}

function extractJsonArray(text) {
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start === -1 || end === -1) {
    throw new Error("Could not find a JSON array in the claim extraction response.");
  }
  return text.slice(start, end + 1);
}

module.exports = { extractClaims };