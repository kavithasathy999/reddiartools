const db = require("../config/db");

const uploadProfile = (req, res) => {
  try {
    const imagePath =
      `${process.env.REACT_APP_API_BASE_URL}/uploads/profile_picture/` +
      req.file.filename;
    const sql =
      "UPDATE admin_profile SET profile_image=? WHERE id=1";
    db.query(sql, [imagePath], (err) => {
      if (err) {
        return res.status(500).json(err);
      }
      res.json({
        success: true,
        imageUrl: imagePath,
      });
    });
  } catch (error) {
    res.status(500).json(error);
  }
};

const getProfile = (req, res) => {
  const sql =
    "SELECT profile_image FROM admin_profile WHERE id=1";
  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }
    res.json(result[0]);
  });
};

module.exports = {
  uploadProfile,
  getProfile,
};