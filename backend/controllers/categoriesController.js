const db = require("../config/db");

exports.addCategory = (req, res) => {
  const { category_name } = req.body;
  const sql = "INSERT INTO categories (category_name) VALUES (?)";
  db.query(sql, [category_name], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ success: true, message: "Category created" });
  });
};

exports.getCategories = (req, res) => {
  const sql = "SELECT * FROM categories ORDER BY id ASC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
};
