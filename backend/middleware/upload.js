const multer = require("multer");
const path = require("path");

// Disk storage (not memory storage) so large scanned images/PDFs
// don't sit entirely in RAM under concurrent uploads.
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "..", "uploads")),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const allowedMimeTypes = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];

const fileFilter = (req, file, cb) => {
  if (allowedMimeTypes.includes(file.mimetype)) return cb(null, true);
  cb(new Error("Unsupported file type. Please upload a PDF, PNG, or JPG."));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB — generous enough for scanned docs
});

module.exports = upload;
