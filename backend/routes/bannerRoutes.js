const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const bannerController = require("../controllers/bannerController");
const MAX_BANNER_IMAGE_SIZE = 3 * 1024 * 1024;

const uploadDir = path.join(__dirname, "..", "uploads", "banner");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`
    );
  }
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_BANNER_IMAGE_SIZE },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  }
});

router.post("/upload", (req, res) => {
  upload.single("image")(req, res, (uploadErr) => {
    if (uploadErr) {
      const message = uploadErr.code === "LIMIT_FILE_SIZE"
        ? "Image size must be 3MB or below"
        : uploadErr.message;
      return res.status(400).json({ error: message });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Image file is required" });
    }
    try {
      res.json({
        imageUrl: `/uploads/banner/${req.file.filename}`
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
});

router.get("/hero-content", bannerController.getBanner);
router.put("/hero-content", bannerController.updateBanner);

module.exports = router;
