const express = require("express");
const path = require("path");

require("dotenv").config({ path: path.join(__dirname, ".env") });
const cors = require("cors");

const ensureSeoSchema = require("./config/seoSchema");
const ensureTestimonialsSchema = require("./config/testimonialsSchema");
const ensureContactMessagesSchema = require("./config/contactMessagesSchema");

const app = express();

app.use(cors());

app.use(express.json());

ensureSeoSchema();
ensureTestimonialsSchema();
ensureContactMessagesSchema();

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

app.use(
  "/api/profile",
  require("./routes/profilePictureRoutes")
);

app.use(
  "/api/brands",
  require("./routes/brandsRoutes")
);

app.use(
  "/api/products",
  require("./routes/productCategoryRoutes")
);

app.use(
  "/api/testimonials",
  require("./routes/testimonialsRoutes")
);

app.use("/api/categories", require("./routes/categoriesRoutes"));
app.use("/api/subcategories", require("./routes/subcategoriesRoutes"));
app.use(
  "/api/blogs",
  require("./routes/blogsRoutes")
);

app.use(
  "/api/banner",
  require("./routes/bannerRoutes")
);

app.use("/api/seo", require("./routes/seoRoutes"));
app.use("/api/contact", require("./routes/contactRoutes"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server Running On Port ${PORT}`);
});
