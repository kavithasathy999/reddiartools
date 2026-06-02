export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function productUrl(product) {
  return `/products/${product.slug || product.id}`;
}

export function blogUrl(blog) {
  return `/blog/${blog.slug || blog.id}`;
}
