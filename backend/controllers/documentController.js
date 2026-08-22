const fs = require("fs");
const Document = require("../models/Document");
const { extractTextFromPDF } = require("../services/pdfService");
const { extractTextFromImage } = require("../services/ocrService");
const {
  generateSummary,
  extractKeyPoints,
  suggestImprovements,
} = require("../services/summaryService");
const { countWords } = require("../utils/textCleaner");
const { asyncHandler } = require("../middleware/errorHandler");

/*
 * POST /api/documents/upload
 * Phase 1: extract text only (PDF parsing or OCR). Deliberately does
 * NOT summarize yet — that happens in a separate call once the user
 * picks a summary length, so re-picking length never re-runs OCR.
 */
const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No file uploaded");
  }

  const isPDF = req.file.mimetype === "application/pdf";
  let extractedText;

  try {
    extractedText = isPDF
      ? await extractTextFromPDF(req.file.path)
      : await extractTextFromImage(req.file.path);
  } finally {
    // Clean up the temp upload regardless of success/failure —
    // we only persist the extracted text, not the original file.
    fs.unlink(req.file.path, () => {});
  }

  const document = await Document.create({
    originalName: req.file.originalname,
    fileType: isPDF ? "pdf" : "image",
    extractedText,
    wordCount: countWords(extractedText),
  });

  res.status(201).json({
    documentId: document._id,
    originalName: document.originalName,
    fileType: document.fileType,
    wordCount: document.wordCount,
    textPreview: extractedText.slice(0, 400),
  });
});

/*
 * POST /api/documents/:id/summarize   body: { length: "short"|"medium"|"long" }
 * Phase 2: generate summary + key points + improvement suggestions
 * for already-extracted text.
 */
const summarizeDocument = asyncHandler(async (req, res) => {
  const { length = "medium" } = req.body;
  if (!["short", "medium", "long"].includes(length)) {
    res.status(400);
    throw new Error("length must be one of: short, medium, long");
  }

  const document = await Document.findById(req.params.id);
  if (!document) {
    res.status(404);
    throw new Error("Document not found");
  }

  const { summary, method } = await generateSummary(document.extractedText, length);
  const keyPoints = extractKeyPoints(document.extractedText);
  const improvementSuggestions = suggestImprovements(document.extractedText);

  document.summary = summary;
  document.summaryLength = length;
  document.summaryMethod = method;
  document.keyPoints = keyPoints;
  document.improvementSuggestions = improvementSuggestions;
  await document.save();

  res.json({
    documentId: document._id,
    summary,
    summaryMethod: method,
    keyPoints,
    improvementSuggestions,
  });
});

// GET /api/documents/:id
const getDocument = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);
  if (!document) {
    res.status(404);
    throw new Error("Document not found");
  }
  res.json(document);
});

// GET /api/documents  — recent history, newest first
const listDocuments = asyncHandler(async (req, res) => {
  const documents = await Document.find()
    .select("originalName fileType wordCount summaryLength createdAt")
    .sort({ createdAt: -1 })
    .limit(20);
  res.json(documents);
});

module.exports = { uploadDocument, summarizeDocument, getDocument, listDocuments };
