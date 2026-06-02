const multer = require("multer");
const path = require("path");
const fs = require("fs");

const createUploader = (folderName) => {
  const uploadPath = path.join(__dirname, "..", "uploads", folderName);
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      cb(
        null,
        `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`
      );
    }
  });

  return multer({
    storage,
    limits: {
      fileSize: 3 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
      const allowed = /jpg|jpeg|png|webp/;
      const ext = allowed.test(
        path.extname(file.originalname).toLowerCase()
      );
      if (ext) {
        cb(null, true);
      } else {
        cb(new Error("Only Images Allowed"));
      }
    }
  });
};

module.exports = createUploader;
