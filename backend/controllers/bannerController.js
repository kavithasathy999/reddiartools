const db = require("../config/db");

exports.getBanner = (req, res) => {
  const sql = "SELECT * FROM banner ORDER BY id ASC";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("GET banner error:", err);
      return res.status(500).json({
        error: "Database error",
        details: err.message
      });
    }
    res.json(results);
  });
};


exports.updateBanner = (req, res) => {
  const slides = req.body;
  if (!Array.isArray(slides)) {
    return res.status(400).json({ error: "Slides must be array" });
  }
  db.query("DELETE FROM banner", (err) => {
    if (err) {
      console.error("DELETE ERROR:", err);
      return res.status(500).json({ error: "Failed to clear banners" });
    }
    if (slides.length === 0) {
       return res.json({ message: "Banner cleared successfully" });
    }
    const insertSql = `
      INSERT INTO banner (id, badge, heading, headingAccent, \`desc\`, image, uploadType)
      VALUES ?
    `;
    const values = slides.map((s, index) => [
      index + 1,
      s.badge || "", 
      s.heading || "", 
      s.headingAccent || "", 
      s.desc || "", 
      s.image || "", 
      "file"
    ]);
    db.query(insertSql, [values], (err) => {
      if (err) {
        console.error("INSERT ERROR:", err);
        return res.status(500).json({ error: "Update failed" });
      }
      res.json({ message: "Banner updated successfully" });
    });
  });
};
