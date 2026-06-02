const express = require("express");

const router = express.Router();

const {
  upload,
  addBrand,
  getBrands,
  updateBrand,
  deleteBrand
} = require("../controllers/brandsController");

const uploadBrandImage = (req, res, next) => {
  upload.single("brand_image")(req, res, (err) => {
    if (err) {
      const message = err.code === "LIMIT_FILE_SIZE"
        ? "Image size must be 3MB or below"
        : err.message;
      return res.status(400).json({ success: false, message });
    }
    next();
  });
};

router.post(
  "/add",
  uploadBrandImage,
  addBrand
);

router.get("/", getBrands);
router.put("/:id", uploadBrandImage, updateBrand);
router.delete("/:id", deleteBrand);

module.exports = router;
