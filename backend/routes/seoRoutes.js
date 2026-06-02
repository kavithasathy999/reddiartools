const router = require("express").Router();
const ctrl = require("../controllers/seoController");

router.get("/", ctrl.listSeoPages);
router.get("/:pageKey", ctrl.getSeoPage);
router.put("/:pageKey", ctrl.saveSeoPage);

module.exports = router;
