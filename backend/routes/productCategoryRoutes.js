const express = require("express");

const router = express.Router();

const createUploader = require("../middleware/upload");

const {
  addProduct,
  getProductsByCategory,
  getExploreProducts,
  getProductBySlug,
  deleteProduct,
  editProduct
} = require("../controllers/productCategoryController");

router.post(
  "/add/:category",
  (req, res, next) => {
    const upload = createUploader(
      "products"
    ).array("product_images", 20);
    upload(req, res, function (err) {
      if (err) {
        const message = err.code === "LIMIT_FILE_SIZE"
          ? "Image size must be 3MB or below"
          : err.message;
        return res.status(400).json({
          success: false,
          message
        });
      }
      next();
    });
  },
  addProduct
);

router.get(
  "/all",
  getProductsByCategory
);

router.get(
  "/explore/:exploreType",
  getExploreProducts
);

router.get(
  "/details/:slug",
  getProductBySlug
);

router.get(
  "/:category",
  getProductsByCategory
);

router.delete(
  "/delete/:id",
  deleteProduct
);

router.put(
  "/edit/:id/:category",
  (req, res, next) => {
    const upload = createUploader("products").array("product_images", 1);
    upload(req, res, function (err) {
      if (err) {
        const message = err.code === "LIMIT_FILE_SIZE"
          ? "Image size must be 3MB or below"
          : err.message;
        return res.status(400).json({ success: false, message });
      }
      next();
    });
  },
  editProduct
);

module.exports = router;
