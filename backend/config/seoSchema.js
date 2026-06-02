const db = require("./db");

const seoColumns = [
  "meta_title TEXT NULL",
  "meta_description TEXT NULL",
  "meta_keywords TEXT NULL",
  "canonical_url TEXT NULL",
  "og_title TEXT NULL",
  "og_description TEXT NULL",
  "og_image TEXT NULL",
  "robots VARCHAR(80) NULL"
];

function addColumnIfMissing(table, columnDefinition) {
  const columnName = columnDefinition.split(" ")[0];
  db.query(`ALTER TABLE ${table} ADD COLUMN ${columnDefinition}`, (err) => {
    if (err && err.code !== "ER_DUP_FIELDNAME") {
      console.log(`SEO schema warning (${table}.${columnName}):`, err.message);
    }
  });
}

function ensureSeoSchema() {
  db.query(
    `CREATE TABLE IF NOT EXISTS seo_pages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      page_key VARCHAR(191) NOT NULL UNIQUE,
      page_label VARCHAR(255) NULL,
      meta_title TEXT NULL,
      meta_description TEXT NULL,
      meta_keywords TEXT NULL,
      canonical_url TEXT NULL,
      og_title TEXT NULL,
      og_description TEXT NULL,
      og_image TEXT NULL,
      robots VARCHAR(80) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
    (err) => {
      if (err) console.log("SEO table warning:", err.message);
    }
  );
  addColumnIfMissing("blogs", "slug VARCHAR(255) NULL");
  addColumnIfMissing("blogs", "`year` VARCHAR(4) NULL");
  addColumnIfMissing("product_categories", "slug VARCHAR(255) NULL");
  addColumnIfMissing("product_categories", "explore_type VARCHAR(50) NULL");
  seoColumns.forEach((column) => {
    addColumnIfMissing("blogs", column);
    addColumnIfMissing("product_categories", column);
  });
}

module.exports = ensureSeoSchema;
