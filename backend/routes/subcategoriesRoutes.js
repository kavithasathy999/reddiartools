const router = require("express").Router();
const ctrl = require("../controllers/subcategoriesController");

router.post("/add", ctrl.addSubcategory);
router.get("/", ctrl.getSubcategories);

module.exports = router;
