const fs = require("fs");
const pdfParse = require("pdf-parse");
const { cleanText } = require("../utils/textCleaner");

// pdf-parse reads the text layer of a PDF (works for text-based PDFs,
// not scanned image-only PDFs — those should go through the image/OCR
// path instead, since a scanned PDF has no embedded text layer).
async function extractTextFromPDF(filePath) {
  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);

  if (!data.text || data.text.trim().length < 20) {
    throw new Error(
      "Could not find readable text in this PDF. If it's a scanned document, try uploading it as an image (PNG/JPG) so OCR can run on it."
    );
  }

  return cleanText(data.text);
}

module.exports = { extractTextFromPDF };
