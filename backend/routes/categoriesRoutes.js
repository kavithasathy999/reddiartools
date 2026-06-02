const router = require("express").Router();
const ctrl = require("../controllers/customCategoriesController");

router.get("/", ctrl.getCustomCategories);
router.post("/save", ctrl.saveCustomCategories);

router.delete("/:category_type", ctrl.deleteCategory);
router.delete("/:category_type/subcategory/:subcategory", ctrl.deleteSubcategory);
router.put("/:category_type/rename", ctrl.renameCategory);
router.put("/:category_type/subcategory/:subcategory/rename", ctrl.renameSubcategory);

module.exports = router;
