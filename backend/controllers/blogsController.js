const db = require("../config/db");
const path = require("path");


exports.getAllBlogs = (req, res) => {
  const sql = "SELECT * FROM blogs ORDER BY id DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
};

exports.addBlog = (req, res) => {
  const { day, month, year, author, title, description, link, imageType, imageUrl } = req.body;
  let imagePath = null;
  if (imageType === "upload" && req.file) {
    imagePath = `/uploads/blogs/${req.file.filename}`;
  }
  if (imageType === "url") {
    imagePath = imageUrl;
  }
  const sql = `
    INSERT INTO blogs (day, month, \`year\`, author, title, description, image, link)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  db.query(
    sql,
    [day, month, year, author, title, description, imagePath, link],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json({
        id: result.insertId,
        day,
        month,
        year,
        author,
        title,
        description,
        image: imagePath,
        link
      });
    }
  );
};

exports.updateBlog = (req, res) => {
  const { id } = req.params;
  const { day, month, year, author, title, description, link, imageType, imageUrl } = req.body;
  let imagePath = imageUrl;
  if (imageType === "upload" && req.file) {
    imagePath = `/uploads/blogs/${req.file.filename}`;
  }
  const sql = `
    UPDATE blogs 
    SET day=?, month=?, \`year\`=?, author=?, title=?, description=?, image=?, link=? 
    WHERE id=?
  `;
  db.query(
    sql,
    [day, month, year, author, title, description, imagePath, link, id],
    (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "Blog updated successfully" });
    }
  );
};

exports.deleteBlog = (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM blogs WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: "Blog deleted successfully" });
  });
};
