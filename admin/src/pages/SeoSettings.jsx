import { useEffect, useMemo, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "./SeoSettings.css";

const fixedPages = [
  { key: "home", label: "Home Page", path: "/" },
  { key: "products", label: "Products Listing", path: "/products" },
  { key: "blog", label: "Blog Listing", path: "/blog" },
  { key: "about", label: "About Page", path: "/about" },
  { key: "contact", label: "Contact Page", path: "/contact" }
];

const initialCategories = [
  { value: "cnc-inserts", label: "CNC Tools (Inserts & Cutters)" },
  { value: "cnc-adaptors", label: "CNC Tools (Adaptors & Holders)" },
  { value: "hss-tools", label: "HSS Tools" },
  { value: "measuring", label: "Measuring Instruments" },
  { value: "workholding", label: "Workholding" }
];

const defaultSeo = {
  page_label: "",
  meta_title: "",
  meta_description: "",
  meta_keywords: "",
  robots: "index,follow"
};

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function SeoSettings() {
  const [customData, setCustomData] = useState({ categories: [], subcategoriesMap: {} });
  const [products, setProducts] = useState([]);
  const [selectedKey, setSelectedKey] = useState("home");
  const [selectedLabel, setSelectedLabel] = useState("Home Page");
  const [form, setForm] = useState(defaultSeo);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories`)
      .then((res) => res.json())
      .then((data) => setCustomData(data || { categories: [], subcategoriesMap: {} }))
      .catch(() => setCustomData({ categories: [], subcategoriesMap: {} }));

    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/all`)
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]));
  }, []);

  const pageOptions = useMemo(() => {
    const options = [...fixedPages];
    const categoryMap = new Map(initialCategories.map((cat) => [cat.value, { ...cat, subcategories: [] }]));
    (customData.categories || []).forEach((cat) => {
      categoryMap.set(cat.value, {
        ...(categoryMap.get(cat.value) || {}),
        ...cat,
        subcategories: categoryMap.get(cat.value)?.subcategories || []
      });
    });
    Object.entries(customData.subcategoriesMap || {}).forEach(([catValue, subs]) => {
      if (!categoryMap.has(catValue)) {
        categoryMap.set(catValue, { value: catValue, label: catValue, subcategories: [] });
      }
      const cat = categoryMap.get(catValue);
      cat.subcategories = Array.from(new Set([...(cat.subcategories || []), ...(subs || [])]));
    });
    products.forEach((product) => {
      if (!product.category_type) return;
      if (!categoryMap.has(product.category_type)) {
        categoryMap.set(product.category_type, {
          value: product.category_type,
          label: product.category_type.replace(/-/g, " "),
          subcategories: []
        });
      }
      const cat = categoryMap.get(product.category_type);
      if (product.subcategory && !cat.subcategories.includes(product.subcategory)) {
        cat.subcategories.push(product.subcategory);
      }
    });
    Array.from(categoryMap.values()).forEach((cat) => {
      options.push({
        key: `category-${cat.value}`,
        label: `Category: ${cat.label}`,
        path: `/products/category/${cat.value}`
      });
      (cat.subcategories || []).forEach((sub) => {
        options.push({
          key: `subcategory-${cat.value}-${slugify(sub)}`,
          label: `Subcategory: ${cat.label} / ${sub}`,
          path: `/products/category/${cat.value}/${slugify(sub)}`
        });
      });
    });
    return options;
  }, [customData, products]);

  const loadSeo = async (pageKey, label) => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/seo/${encodeURIComponent(pageKey)}`);
      const data = await res.json();
      setForm({
        ...defaultSeo,
        ...data,
        page_label: data.page_label || label
      });
    } catch {
      toast.error("Failed to load SEO settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const current = pageOptions.find((item) => item.key === selectedKey) || pageOptions[0];
    if (current) {
      setSelectedKey(current.key);
      setSelectedLabel(current.label);
      loadSeo(current.key, current.label);
    }
  }, [pageOptions]);

  const handleSelect = (e) => {
    const option = pageOptions.find((item) => item.key === e.target.value);
    if (!option) return;
    setSelectedKey(option.key);
    setSelectedLabel(option.label);
    loadSeo(option.key, option.label);
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/seo/${encodeURIComponent(selectedKey)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page_label: selectedLabel,
          meta_title: form.meta_title || "",
          meta_description: form.meta_description || "",
          meta_keywords: form.meta_keywords || "",
          robots: form.robots || "index,follow"
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data?.error || "Save failed");
        return;
      }
      toast.success("SEO settings saved");
    } catch {
      toast.error("Server error");
    }
  };

  return (
    <div className="seo-admin-wrapper">
      <ToastContainer autoClose={1800} />
      <div className="seo-title-row">
        <div>
          <h1 className="seo-admin-title">SEO Settings</h1>
          <p className="seo-admin-subtitle">Manage dynamic titles, descriptions, keywords, and robots tags.</p>
        </div>
      </div>

      <div className="seo-panel">
        <div className="seo-picker">
          <label>Choose Page</label>
          <select value={selectedKey} onChange={handleSelect}>
            {pageOptions.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label} ({item.path})
              </option>
            ))}
          </select>
        </div>

        <form className="seo-form" onSubmit={handleSave}>
          <div className="seo-form-grid">
            <label>
              Meta Title
              <input name="meta_title" value={form.meta_title || ""} onChange={handleChange} placeholder="Best CNC Tools Supplier in Chennai" />
            </label>
            <label style={{display: "none"}}>
              Robots
              <input name="robots" value={form.robots || ""} onChange={handleChange} placeholder="index,follow" />
            </label>
          </div>

          <label>
            Meta Description
            <textarea name="meta_description" value={form.meta_description || ""} onChange={handleChange} rows={3} placeholder="Write a search-friendly summary for this page." />
          </label>

          <label>
            Meta Keywords
            <input name="meta_keywords" value={form.meta_keywords || ""} onChange={handleChange} placeholder="cnc tools, hss tools, measuring instruments" />
          </label>

          <button className="seo-save-btn" disabled={loading} type="submit">
            {loading ? "Loading..." : "Save SEO"}
          </button>
        </form>
      </div>
    </div>
  );
}
