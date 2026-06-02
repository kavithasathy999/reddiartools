const db = require("../config/db");

exports.getTestimonials = (req, res) => {
  const sql = "SELECT * FROM testimonials ORDER BY id DESC";
  db.query(sql, (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json(err);
    }
    res.status(200).json(result);
  });
};

exports.addTestimonial = (req, res) => {
  const { name, designation, company, review, rating } = req.body;
  const sql = `INSERT INTO testimonials (name, designation, company, review, rating) VALUES (?, ?, ?, ?, ?)`;
  db.query(
    sql,
    [name, designation, company, review, rating],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json(err);
      }
      res.status(201).json({
        message: "Testimonial added successfully",
      });
    }
  );
};

exports.updateTestimonial = (req, res) => {
  const { id } = req.params;
  const { name, designation, company, review, rating } = req.body;
  const sql = `
    UPDATE testimonials 
    SET name = ?, designation = ?, company = ?, review = ?, rating = ?
    WHERE id = ?
  `;
  db.query(
    sql,
    [name, designation, company, review, rating, id],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json(err);
      }
      res.status(200).json({
        message: "Testimonial updated successfully",
      });
    }
  );
};

exports.deleteTestimonial = (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM testimonials WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json(err);
    }
    res.status(200).json({
      message: "Testimonial deleted successfully",
    });
  });
};