// Shared cleanup for text coming out of either extraction path
// (pdf-parse and Tesseract produce different whitespace noise).
function cleanText(raw) {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function splitIntoSentences(text) {
  // Naive but dependency-free sentence splitter: good enough for
  // extractive scoring, which only needs rough sentence boundaries.
  return text
    .replace(/\n/g, " ")
    .match(/[^.!?]+[.!?]+(\s|$)/g)
    ?.map((s) => s.trim())
    .filter((s) => s.length > 0) || [text];
}

function countWords(text) {
  return text.split(/\s+/).filter(Boolean).length;
}

module.exports = { cleanText, splitIntoSentences, countWords };
