const db = require("../config/db");

const fields = [
  "meta_title",
  "meta_description",
  "meta_keywords",
  "robots"
];

exports.getSeoPage = (req, res) => {
  const { pageKey } = req.params;
  db.query("SELECT * FROM seo_pages WHERE page_key = ? LIMIT 1", [pageKey], (err, rows) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json(rows[0] || { page_key: pageKey });
  });
};

exports.saveSeoPage = (req, res) => {
  const { pageKey } = req.params;
  const pageLabel = req.body.page_label || pageKey;
  const values = fields.map((field) => req.body[field] || null);
  const sql = `
    INSERT INTO seo_pages
    (page_key, page_label, ${fields.join(", ")})
    VALUES (?, ?, ${fields.map(() => "?").join(", ")})
    ON DUPLICATE KEY UPDATE
      page_label = VALUES(page_label),
      ${fields.map((field) => `${field} = VALUES(${field})`).join(", ")}
  `;
  db.query(sql, [pageKey, pageLabel, ...values], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true, message: "SEO settings saved" });
  });
};

exports.listSeoPages = (req, res) => {
  db.query("SELECT * FROM seo_pages ORDER BY page_label ASC", (err, rows) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json(rows);
  });
};

exports.deleteSeoPage = (req, res) => {
  const { pageKey } = req.params;
  db.query("DELETE FROM seo_pages WHERE page_key = ?", [pageKey], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true, message: "SEO settings deleted" });
  });
};
