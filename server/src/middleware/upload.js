const fs = require("fs");
const path = require("path");
const multer = require("multer");

const UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Use memoryStorage so images are stored directly in MongoDB/SQLite as Data URLs
// and never lost on ephemeral hosts (like Render Free tier).
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/jpg", "image/gif"];
    if (allowed.includes(file.mimetype)) return cb(null, true);
    return cb(new Error("Only JPG, PNG, WEBP, and GIF images are allowed."));
  },
});

function fileToDataUrl(file) {
  if (!file || !file.buffer) return null;
  const mime = file.mimetype || "image/jpeg";
  return `data:${mime};base64,${file.buffer.toString("base64")}`;
}

module.exports = { upload, fileToDataUrl, UPLOAD_DIR };
