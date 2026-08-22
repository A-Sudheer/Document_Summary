const express = require("express");
const upload = require("../middleware/upload");
const {
  uploadDocument,
  summarizeDocument,
  getDocument,
  listDocuments,
} = require("../controllers/documentController");

const router = express.Router();

router.post("/upload", upload.single("file"), uploadDocument);
router.post("/:id/summarize", summarizeDocument);
router.get("/:id", getDocument);
router.get("/", listDocuments);

module.exports = router;
