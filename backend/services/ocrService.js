const Tesseract = require("tesseract.js");
const { cleanText } = require("../utils/textCleaner");

// Tesseract.js runs OCR fully in Node (downloads the 'eng' language
// model on first use and caches it) — no external API key needed,
// which keeps this feature on the free tier by construction.
async function extractTextFromImage(filePath) {
  const {
    data: { text },
  } = await Tesseract.recognize(filePath, "eng", {
    // logger omitted in production; enable for local debugging:
    // logger: (m) => console.log(m),
  });

  if (!text || text.trim().length < 10) {
    throw new Error(
      "OCR could not extract readable text from this image. Try a clearer scan or higher-resolution photo."
    );
  }

  return cleanText(text);
}

module.exports = { extractTextFromImage };
