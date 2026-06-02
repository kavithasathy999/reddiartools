const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../data/custom_categories.json");

if (!fs.existsSync(dataPath)) {
  if (!fs.existsSync(path.dirname(dataPath))) {
    fs.mkdirSync(path.dirname(dataPath));
  }
  fs.writeFileSync(dataPath, JSON.stringify({ categories: [], subcategoriesMap: {} }));
}

exports.getCustomCategories = (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Failed to read" });
  }
};

exports.saveCustomCategories = (req, res) => {
  try {
    const { categories, subcategoriesMap } = req.body;
    fs.writeFileSync(dataPath, JSON.stringify({ categories, subcategoriesMap }, null, 2));
    res.json({ success: true, message: "Saved successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to save" });
  }
};

const db = require("../config/db");

exports.deleteCategory = (req, res) => {
  const { category_type } = req.params;
  try {
    const data = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    const newCategories = data.categories.filter(c => c.value !== category_type);
    const newSubMap = { ...data.subcategoriesMap };
    delete newSubMap[category_type];
    fs.writeFileSync(dataPath, JSON.stringify({ categories: newCategories, subcategoriesMap: newSubMap }, null, 2));
    db.query(`SELECT product_image FROM product_categories WHERE category_type = ?`, [category_type], (err, results) => {
      if (results) {
        results.forEach(row => {
          if (row.product_image) {
            const imgPath = path.join(__dirname, "..", row.product_image.replace(/^\/+/, ""));
            fs.unlink(imgPath, () => {});
          }
        });
      }
      db.query(`DELETE FROM product_categories WHERE category_type = ?`, [category_type], () => {
        res.json({ success: true, message: "Category and products deleted" });
      });
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete category" });
  }
};

exports.deleteSubcategory = (req, res) => {
  const { category_type, subcategory } = req.params;
  try {
    const data = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    if (data.subcategoriesMap[category_type]) {
      data.subcategoriesMap[category_type] = data.subcategoriesMap[category_type].filter(s => s !== subcategory);
    }
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
    db.query(`SELECT product_image FROM product_categories WHERE category_type = ? AND subcategory = ?`, [category_type, subcategory], (err, results) => {
      if (results) {
        results.forEach(row => {
          if (row.product_image) {
            const imgPath = path.join(__dirname, "..", row.product_image.replace(/^\/+/, ""));
            fs.unlink(imgPath, () => {});
          }
        });
      }
      db.query(`DELETE FROM product_categories WHERE category_type = ? AND subcategory = ?`, [category_type, subcategory], () => {
        res.json({ success: true, message: "Subcategory and products deleted" });
      });
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete subcategory" });
  }
};

exports.renameCategory = (req, res) => {
  const { category_type } = req.params;
  const { newLabel } = req.body;
  try {
    const data = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    let found = false;
    data.categories = data.categories.map(c => {
      if (c.value === category_type) {
        found = true;
        return { ...c, label: newLabel };
      }
      return c;
    });
    if (!found) {
        data.categories.push({ value: category_type, label: newLabel });
    }
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
    res.json({ success: true, message: "Category renamed" });
  } catch (err) {
    res.status(500).json({ error: "Failed to rename category" });
  }
};

exports.renameSubcategory = (req, res) => {
  const { category_type, subcategory } = req.params;
  const { newSubcategory } = req.body;
  try {
    const data = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    if (data.subcategoriesMap[category_type]) {
      const idx = data.subcategoriesMap[category_type].indexOf(subcategory);
      if (idx !== -1) {
        data.subcategoriesMap[category_type][idx] = newSubcategory;
      } else {
        data.subcategoriesMap[category_type].push(newSubcategory);
      }
    } else {
       data.subcategoriesMap[category_type] = [newSubcategory];
    }
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));

    db.query(`UPDATE product_categories SET subcategory = ? WHERE category_type = ? AND subcategory = ?`, [newSubcategory, category_type, subcategory], () => {
      res.json({ success: true, message: "Subcategory renamed" });
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to rename subcategory" });
  }
};
