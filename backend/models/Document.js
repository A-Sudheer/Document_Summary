const mongoose = require("mongoose");

/*
 * A Document goes through two phases, reflected as optional fields:
 *  1. Upload+extraction  -> originalName, fileType, extractedText, wordCount
 *  2. Summarization      -> summary, keyPoints, improvementSuggestions
 * Splitting it this way lets the user pick a summary length AFTER
 * extraction without re-uploading or re-running OCR (which is the
 * slow, expensive step).
 */
const documentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    fileType: { type: String, enum: ["pdf", "image"], required: true },
    extractedText: { type: String, required: true },
    wordCount: { type: Number, default: 0 },

    summaryLength: { type: String, enum: ["short", "medium", "long"], default: null },
    summary: { type: String, default: "" },
    keyPoints: { type: [String], default: [] },
    improvementSuggestions: { type: [String], default: [] },

    summaryMethod: { type: String, enum: ["ai", "extractive-fallback"], default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Document", documentSchema);
