function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildUniqueSlug(baseValue, id) {
  const baseSlug = slugify(baseValue) || "item";
  return id ? `${baseSlug}-${id}` : baseSlug;
}

module.exports = {
  slugify,
  buildUniqueSlug
};
