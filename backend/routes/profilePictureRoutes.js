const express = require("express");
const router = express.Router();

const multer = require("multer");
const path = require("path");

const {
  uploadProfile,
  getProfile,
} = require("../controllers/profilePictureController");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/profile_picture/");
  },

  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() + path.extname(file.originalname)
    );
  },
});

const upload = multer({ storage });

router.post(
  "/upload-profile",
  upload.single("profile"),
  uploadProfile
);

router.get("/get-profile", getProfile);

module.exports = router;