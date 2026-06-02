const db = require("./db");

function ensureContactMessagesSchema() {
  db.query(
    `CREATE TABLE IF NOT EXISTS contact_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      designation VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      country_code VARCHAR(10) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      company_name VARCHAR(255) NOT NULL,
      subject VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      mail_status ENUM('pending', 'sent', 'failed') NOT NULL DEFAULT 'pending',
      mail_error TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
    (err) => {
      if (err) console.log("Contact messages table warning:", err.message);
    }
  );
}

module.exports = ensureContactMessagesSchema;
