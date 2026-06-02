const db = require("../config/db");
const fs = require("fs");
const path = require("path");
const { buildUniqueSlug } = require("../utils/slugify");

const seoFields = [
  "meta_title",
  "meta_description",
  "meta_keywords",
  "robots"
];

const getProductImagePath = (file) => `/uploads/products/${file.filename}`;
const EXPLORE_PRODUCT_LIMIT = 8;
const MAX_SUMMARY_LENGTH = 350;
const normalizeExploreType = (value) => {
  const allowed = ["recent", "bestSeller", "top", "newArrivals", "topRating"];
  return allowed.includes(value) ? value : null;
};

const validateExploreLimit = (exploreType, productCount, excludeProductId, callback) => {
  if (!exploreType) return callback(null);
  const excludeClause = excludeProductId ? " AND id != ?" : "";
  const params = excludeProductId ? [exploreType, excludeProductId] : [exploreType];
  const sql = `SELECT COUNT(*) AS total FROM product_categories WHERE explore_type = ?${excludeClause}`;
  db.query(sql, params, (err, rows) => {
    if (err) return callback(err);
    const currentTotal = rows[0]?.total || 0;
    if (currentTotal + productCount > EXPLORE_PRODUCT_LIMIT) {
      return callback(null, {
        success: false,
        message: "Maximum 8 products only allowed for this explore type"
      });
    }
    callback(null);
  });
};

exports.addProduct = (req, res) => {
  const category_type = req.params.category || req.body.category_type;
  const { tool_name, summary_note, subcategory } = req.body;
  const explore_type = normalizeExploreType(req.body.explore_type);
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      success: false,
      message: "No Images Uploaded"
    });
  }
  if ((summary_note || "").trim().length > MAX_SUMMARY_LENGTH) {
    return res.status(400).json({
      success: false,
      message: `Summary note must be ${MAX_SUMMARY_LENGTH} characters or below`
    });
  }
  validateExploreLimit(explore_type, req.files.length, null, (limitErr, limitResponse) => {
    if (limitErr) return res.status(500).json({ success: false, error: limitErr.message });
    if (limitResponse) return res.status(400).json(limitResponse);

  const values = req.files.map((file) => [
    tool_name || subcategory || null,
    category_type,
    subcategory || null,
    tool_name || null,
    summary_note || null,
    getProductImagePath(file),
    null,
    explore_type,
    ...seoFields.map((field) => req.body[field] || null)
  ]);
  const sql = `
    INSERT INTO product_categories
    (
      product_name,
      category_type,
      subcategory,
      tool_name,
      summary_note,
      product_image,
      slug,
      explore_type,
      ${seoFields.join(", ")}
    )
    VALUES ?
  `;
  db.query(sql, [values], (err, result) => {
    if (err) {
      console.log("DB Insert Error:", err);
      return res.status(500).json({ success: false, error: err.message });
    }
    Array.from({ length: req.files.length }, (_, index) => result.insertId + index).forEach((id) => {
      const slug = buildUniqueSlug(tool_name || subcategory || "product", id);
      db.query("UPDATE product_categories SET slug = ? WHERE id = ?", [slug, id]);
    });
    res.json({ success: true, message: "Products Added Successfully" });
  });
  });
};

exports.getProductsByCategory = (req, res) => {
  const category = req.params.category;
  const isAll = !category || category === "all";
  const sql = isAll
    ? "SELECT * FROM product_categories ORDER BY id DESC"
    : "SELECT * FROM product_categories WHERE category_type = ? ORDER BY id DESC";
  const params = isAll ? [] : [category];
  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json(err);
    result.forEach((product) => {
      if (!product.slug) {
        product.slug = buildUniqueSlug(
          product.tool_name || product.subcategory || product.product_name,
          product.id
        );
        db.query("UPDATE product_categories SET slug = ? WHERE id = ?", [product.slug, product.id]);
      }
    });
    res.json(result);
  });
};

exports.getExploreProducts = (req, res) => {
  const exploreType = normalizeExploreType(req.params.exploreType);
  if (!exploreType) {
    return res.status(400).json({ success: false, message: "Invalid explore product type" });
  }
  const sql = `
    SELECT *
    FROM product_categories
    WHERE explore_type = ?
    ORDER BY id DESC
    LIMIT ${EXPLORE_PRODUCT_LIMIT}
  `;
  db.query(sql, [exploreType], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
};

exports.getProductBySlug = (req, res) => {
  const slug = req.params.slug;
  const sql = `
    SELECT * FROM product_categories
    WHERE slug = ? OR id = ?
    LIMIT 1
  `;
  db.query(sql, [slug, slug], (err, rows) => {
    if (err) return res.status(500).json(err);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    const product = rows[0];
    if (!product.slug) {
      product.slug = buildUniqueSlug(
        product.tool_name || product.subcategory || product.product_name,
        product.id
      );
      db.query("UPDATE product_categories SET slug = ? WHERE id = ?", [product.slug, product.id]);
    }
    res.json(product);
  });
};

exports.deleteProduct = (req, res) => {
  const productId = req.params.id;
  const getSql = "SELECT product_image FROM product_categories WHERE id = ?";
  db.query(getSql, [productId], (err, result) => {
    if (err) return res.status(500).json(err);
    if (result.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }
    const imagePath = result[0].product_image;
    const deleteSql = "DELETE FROM product_categories WHERE id = ?";
    db.query(deleteSql, [productId], (deleteErr) => {
      if (deleteErr) return res.status(500).json(deleteErr);
      if (imagePath) {
        const fullPath = path.join(__dirname, "..", imagePath.replace(/^\/+/, ""));
        fs.unlink(fullPath, (unlinkErr) => {
          if (unlinkErr) console.log("Image delete error:", unlinkErr);
        });
      }
      res.json({
        success: true,
        message: "Product Deleted Successfully"
      });
    });
  });
};

exports.editProduct = (req, res) => {
  const productId = req.params.id;
  const { category_type, subcategory, tool_name, summary_note } = req.body;
  const explore_type = normalizeExploreType(req.body.explore_type);
  if ((summary_note || "").trim().length > MAX_SUMMARY_LENGTH) {
    return res.status(400).json({
      success: false,
      message: `Summary note must be ${MAX_SUMMARY_LENGTH} characters or below`
    });
  }
  validateExploreLimit(explore_type, 1, productId, (limitErr, limitResponse) => {
    if (limitErr) return res.status(500).json({ success: false, error: limitErr.message });
    if (limitResponse) return res.status(400).json(limitResponse);

  const slug = buildUniqueSlug(tool_name || subcategory || "product", productId);
  let sql = `
    UPDATE product_categories
    SET category_type = ?, subcategory = ?, tool_name = ?, product_name = ?,
      summary_note = ?, slug = ?, explore_type = ?, ${seoFields.map((field) => `${field} = ?`).join(", ")}
  `;
  const values = [
    category_type,
    subcategory,
    tool_name,
    tool_name || subcategory,
    summary_note,
    slug,
    explore_type,
    ...seoFields.map((field) => req.body[field] || null)
  ];
  if (req.files && req.files.length > 0) {
    const file = req.files[0];
    const imagePath = getProductImagePath(file);
    sql += ", product_image = ?";
    values.push(imagePath);
  }
  sql += " WHERE id = ?";
  values.push(productId);
  db.query(sql, values, (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true, message: "Product Updated Successfully" });
  });
  });
};
