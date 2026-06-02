const db = require("../config/db");

exports.addSubcategory = (req, res) => {
  const { category_id, subcategory_name } = req.body;
  const sql =
    "INSERT INTO subcategories (category_id, subcategory_name) VALUES (?, ?)";
  db.query(sql, [category_id, subcategory_name], (err, result) => {
    if (err) return res.status(500).json(err);

    res.json({ success: true, message: "Subcategory added" });
  });
};

exports.getSubcategories = (req, res) => {
  const sql = `
    SELECT s.id, s.subcategory_name, c.category_name, c.id AS category_id
    FROM subcategories s
    JOIN categories c ON s.category_id = c.id
    ORDER BY c.id ASC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);

    res.json(results);
  });
};
