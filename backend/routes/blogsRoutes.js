const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../config/db");
const { buildUniqueSlug } = require("../utils/slugify");

const seoFields = [
  "meta_title",
  "meta_description",
  "meta_keywords",
  "robots"
];

const MAX_BLOG_IMAGE_SIZE = 3 * 1024 * 1024;

const uploadDir = "uploads/blogs";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_BLOG_IMAGE_SIZE },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  }
});

const uploadBlogImage = (req, res, next) => {
  upload.single("image")(req, res, (uploadErr) => {
    if (uploadErr) {
      const message = uploadErr.code === "LIMIT_FILE_SIZE"
        ? "Image size must be 3MB or below"
        : uploadErr.message;
      return res.status(400).json({ error: message });
    }
    next();
  });
};

router.get("/", (req, res) => {
  db.query("SELECT * FROM blogs ORDER BY id DESC", (err, result) => {
    if (err) {
      console.log("DB ERROR:", err);
      return res.status(500).json(err);
    }
    result.forEach((blog) => {
      if (!blog.slug) {
        blog.slug = buildUniqueSlug(blog.title || "blog", blog.id);
        db.query("UPDATE blogs SET slug = ? WHERE id = ?", [blog.slug, blog.id]);
      }
    });
    res.json(result);
  });
});

router.get("/details/:slug", (req, res) => {
  db.query(
    "SELECT * FROM blogs WHERE slug = ? OR id = ? LIMIT 1",
    [req.params.slug, req.params.slug],
    (err, rows) => {
      if (err) {
        console.log("DB ERROR:", err);
        return res.status(500).json(err);
      }
      if (!rows.length) return res.status(404).json({ message: "Blog not found" });
      const blog = rows[0];
      if (!blog.slug) {
        blog.slug = buildUniqueSlug(blog.title || "blog", blog.id);
        db.query("UPDATE blogs SET slug = ? WHERE id = ?", [blog.slug, blog.id]);
      }
      res.json(blog);
    }
  );
});

router.post("/", uploadBlogImage, (req, res) => {
  const { day, month, year, author, title, description, link, existingImage } = req.body;
  if (!req.file) {
    return res.status(400).json({ error: "Please upload a blog image" });
  }
  const imagePath =
    req.file
      ? `/uploads/blogs/${req.file.filename}`
      : existingImage || null;
  db.query(
    `INSERT INTO blogs (day, month, \`year\`, author, title, description, image_path, link, slug, ${seoFields.join(", ")})
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ${seoFields.map(() => "?").join(", ")})`,
    [
      day,
      month,
      year,
      author,
      title,
      description,
      imagePath,
      link,
      null,
      ...seoFields.map((field) => req.body[field] || null)
    ],
    (err, result) => {
      if (err) {
        console.log("DB ERROR:", err);
        return res.status(500).json(err);
      }
      const slug = buildUniqueSlug(title || "blog", result.insertId);
      db.query("UPDATE blogs SET slug = ? WHERE id = ?", [slug, result.insertId]);
      res.json({
        id: result.insertId,
        day,
        month,
        year,
        author,
        title,
        description,
        image_path: imagePath,
        link,
        slug
      });
    }
  );
});

router.put("/:id", uploadBlogImage, (req, res) => {
  const { id } = req.params;
  const { day, month, year, author, title, description, link, existingImage } = req.body;
  const imagePath =
    req.file
      ? `/uploads/blogs/${req.file.filename}`
      : existingImage || null;
  const slug = buildUniqueSlug(title || "blog", id);
  db.query(
    `UPDATE blogs 
     SET day=?, month=?, \`year\`=?, author=?, title=?, description=?, image_path=?, link=?, slug=?,
     ${seoFields.map((field) => `${field}=?`).join(", ")}
     WHERE id=?`,
    [
      day,
      month,
      year,
      author,
      title,
      description,
      imagePath,
      link,
      slug,
      ...seoFields.map((field) => req.body[field] || null),
      id
    ],
    (err) => {
      if (err) {
        console.log("DB ERROR:", err);
        return res.status(500).json(err);
      }
      res.json({ message: "Updated successfully" });
    }
  );
});

router.delete("/:id", (req, res) => {
  db.query("DELETE FROM blogs WHERE id=?", [req.params.id], (err) => {
    if (err) {
      console.log("DB ERROR:", err);
      return res.status(500).json(err);
    }
    res.json({ message: "Deleted successfully" });
  });
});

module.exports = router;
