const axios = require("axios");
const { splitIntoSentences, countWords } = require("../utils/textCleaner");

const HF_API_URL =
  "https://api-inference.huggingface.co/models/facebook/bart-large-cnn";

// Length presets. For the AI model these map to token budgets; for the
// extractive fallback they map to "how many top sentences to keep".
const LENGTH_PRESETS = {
  short: { max_length: 60, min_length: 20, sentenceCount: 3 },
  medium: { max_length: 150, min_length: 60, sentenceCount: 6 },
  long: { max_length: 300, min_length: 120, sentenceCount: 10 },
};

/* ---------- Abstractive summary via Hugging Face free Inference API ---------- */

async function summarizeWithAI(text, length) {
  const preset = LENGTH_PRESETS[length];
  // BART's practical input window is ~1024 tokens; we conservatively
  // cap by characters to stay well under that without needing a tokenizer.
  const truncated = text.slice(0, 4000);

  const response = await axios.post(
    HF_API_URL,
    {
      inputs: truncated,
      parameters: { max_length: preset.max_length, min_length: preset.min_length },
      options: { wait_for_model: true },
    },
    {
      headers: { Authorization: `Bearer ${process.env.HF_API_KEY}` },
      timeout: 30000,
    }
  );

  const summaryText = response.data?.[0]?.summary_text;
  if (!summaryText) throw new Error("Empty response from summarization model");
  return summaryText.trim();
}

/* ---------- Extractive fallback (no API key / API unavailable) ---------- */
/*
 * Classic word-frequency scoring:
 *  1. Score each word by how often it appears (proxy for "important topic").
 *  2. Score each sentence by summing its words' scores.
 *  3. Keep the top-N highest-scoring sentences, restored to original order.
 * It's not as fluent as an abstractive model, but it's deterministic,
 * free, and needs no network call — a reasonable degrade path.
 */
const STOPWORDS = new Set(
  "a an the is are was were be been being and or but if in on at to for of with as by from this that these those it its it's".split(" ")
);

function scoreSentences(sentences) {
  const freq = {};
  sentences.forEach((s) => {
    s.toLowerCase()
      .match(/[a-z']+/g)
      ?.forEach((w) => {
        if (!STOPWORDS.has(w)) freq[w] = (freq[w] || 0) + 1;
      });
  });

  return sentences.map((sentence, index) => {
    const words = sentence.toLowerCase().match(/[a-z']+/g) || [];
    const score = words.reduce((sum, w) => sum + (freq[w] || 0), 0) / (words.length || 1);
    return { sentence, index, score };
  });
}

function summarizeExtractive(text, length) {
  const preset = LENGTH_PRESETS[length];
  const sentences = splitIntoSentences(text);
  if (sentences.length <= preset.sentenceCount) return sentences.join(" ");

  const scored = scoreSentences(sentences);
  const top = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, preset.sentenceCount)
    .sort((a, b) => a.index - b.index); // restore reading order

  return top.map((s) => s.sentence).join(" ");
}

/* ---------- Public entry point: try AI, gracefully degrade ---------- */

async function generateSummary(text, length = "medium") {
  if (process.env.HF_API_KEY) {
    try {
      const summary = await summarizeWithAI(text, length);
      return { summary, method: "ai" };
    } catch (err) {
      console.warn("HF summarization failed, falling back to extractive:", err.message);
    }
  }
  return { summary: summarizeExtractive(text, length), method: "extractive-fallback" };
}

/* ---------- Key points: always extractive (cheap, and users expect
   key points to be verbatim-ish claims traceable to the source text) --------- */

function extractKeyPoints(text, count = 5) {
  const sentences = splitIntoSentences(text);
  if (sentences.length <= count) return sentences;

  const scored = scoreSentences(sentences);
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .sort((a, b) => a.index - b.index)
    .map((s) => s.sentence.trim());
}

/* ---------- Improvement suggestions: rule-based heuristics ---------- */
/*
 * Deliberately NOT an LLM call — these are cheap, instant, and don't
 * consume free-tier API quota. If you want richer feedback later,
 * swap this function's body for a prompt to the same HF/Gemini model
 * asking it to critique clarity/structure; the call site doesn't change.
 */
function suggestImprovements(text) {
  const suggestions = [];
  const sentences = splitIntoSentences(text);
  const words = countWords(text);
  const avgSentenceLength = words / (sentences.length || 1);

  if (avgSentenceLength > 28) {
    suggestions.push(
      "Several sentences run quite long (avg. " +
        Math.round(avgSentenceLength) +
        " words). Breaking them up would make the document easier to skim."
    );
  }

  const headingLike = /\n[A-Z][A-Za-z0-9 ]{2,40}\n/.test("\n" + text);
  if (!headingLike && words > 400) {
    suggestions.push(
      "This is a long document with no clear section headings — adding them would help readers navigate it."
    );
  }

  const passiveMatches = text.match(/\b(is|are|was|were|be|been|being)\s+\w+ed\b/gi) || [];
  if (passiveMatches.length / (sentences.length || 1) > 0.25) {
    suggestions.push(
      "There's frequent use of passive voice — switching some sentences to active voice would make the writing more direct."
    );
  }

  if (words < 100) {
    suggestions.push(
      "The document is quite short; consider adding more supporting detail or context if this is meant to stand alone."
    );
  }

  if (suggestions.length === 0) {
    suggestions.push("No major structural issues detected — the document reads clearly.");
  }

  return suggestions;
}

module.exports = { generateSummary, extractKeyPoints, suggestImprovements, LENGTH_PRESETS };
