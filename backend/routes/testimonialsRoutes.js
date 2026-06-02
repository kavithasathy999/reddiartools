const express = require("express");
const router = express.Router();

const {
  getTestimonials,
  addTestimonial,
  deleteTestimonial,
  updateTestimonial,
} = require("../controllers/testimonialsController");

router.get("/", getTestimonials);

router.post("/", addTestimonial);

router.put("/:id", updateTestimonial); 

router.delete("/:id", deleteTestimonial);

module.exports = router;