const path = require("path");
const multer = require("multer");
const fs = require("fs");
const db = require("../config/db");

const uploadDir = path.join(__dirname, "..", "uploads", "brands");
const brandImageUrlPath = "/uploads/brands";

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
  limits: {
    fileSize: 3 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowed = /jpg|jpeg|png|webp/;
    const ext = allowed.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mime = file.mimetype.startsWith("image/");
    if (ext && mime) {
      cb(null, true);
    } else {
      cb(new Error("Only image files allowed"));
    }
  }
});

const addBrand = (req, res) => {
  const { brand_name } = req.body;
  if (!brand_name || !req.file) {
    return res.status(400).json({
      success: false,
      message: "Brand name and logo are required"
    });
  }
  const brand_image = req.file
    ? `${brandImageUrlPath}/${req.file.filename}`
    : "";
  const sql = "INSERT INTO brands (brand_name, brand_image) VALUES (?, ?)";
  db.query(
    sql,
    [brand_name, brand_image],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json(err);
      }
      res.json({
        success: true,
        message: "Brand Added Successfully",
        id: result.insertId,
        brand_name,
        brand_image
      });
    }
  );
};

const getBrands = (req, res) => {
  const sql = "SELECT * FROM brands ORDER BY id DESC";
  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }
    res.json(result);
  });
};

const updateBrand = (req, res) => {
  const { id } = req.params;
  const { brand_name, existingImage } = req.body;
  const brand_image = req.file
    ? `${brandImageUrlPath}/${req.file.filename}`
    : existingImage || "";

  if (!brand_name || !brand_image) {
    return res.status(400).json({
      success: false,
      message: "Brand name and logo are required"
    });
  }

  const sql = "UPDATE brands SET brand_name = ?, brand_image = ? WHERE id = ?";
  db.query(sql, [brand_name, brand_image, id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({
        success: false,
        message: "Brand update failed"
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Brand not found"
      });
    }
    res.json({
      success: true,
      message: "Brand Updated Successfully"
    });
  });
};

const deleteBrand = (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM brands WHERE id = ?", [id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({
        success: false,
        message: "Brand delete failed"
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Brand not found"
      });
    }
    res.json({
      success: true,
      message: "Brand Deleted Successfully"
    });
  });
};

module.exports = {
  upload,
  addBrand,
  getBrands,
  updateBrand,
  deleteBrand
};
