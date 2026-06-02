const db = require("./db");

function ensureTestimonialsSchema() {
  db.query(
    `CREATE TABLE IF NOT EXISTS testimonials (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      designation VARCHAR(255) NOT NULL,
      company VARCHAR(255) NOT NULL,
      review TEXT NOT NULL,
      rating TINYINT NOT NULL DEFAULT 5,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
    (err) => {
      if (err) console.log("Testimonials table warning:", err.message);
    }
  );
}

module.exports = ensureTestimonialsSchema;
