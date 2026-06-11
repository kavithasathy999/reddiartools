import { useEffect, useMemo, useState, useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import { Search, X, ChevronDown } from "lucide-react";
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
  const [savedSeos, setSavedSeos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [editItem, setEditItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [form, setForm] = useState(defaultSeo);

  const [configPageKey, setConfigPageKey] = useState("");
  const [isConfigDropdownOpen, setIsConfigDropdownOpen] = useState(false);
  const [configSearchQuery, setConfigSearchQuery] = useState("");
  const dropdownRef = useRef(null);

  const fetchSavedSeos = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/seo`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setSavedSeos(data);
      }
    } catch (err) {
      console.error("Failed to load saved SEO settings", err);
    }
  };

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories`)
      .then((res) => res.json())
      .then((data) => setCustomData(data || { categories: [], subcategoriesMap: {} }))
      .catch(() => setCustomData({ categories: [], subcategoriesMap: {} }));

    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/all`)
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]));

    fetchSavedSeos();
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsConfigDropdownOpen(false);
        setConfigSearchQuery("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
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

  const seoList = useMemo(() => {
    return pageOptions.map((opt) => {
      const saved = savedSeos.find((s) => s.page_key === opt.key);
      return {
        key: opt.key,
        label: opt.label,
        path: opt.path,
        meta_title: saved?.meta_title || "",
        meta_description: saved?.meta_description || "",
        meta_keywords: saved?.meta_keywords || "",
        robots: saved?.robots || "index,follow",
        isSaved: !!saved
      };
    });
  }, [pageOptions, savedSeos]);

  const savedSeoList = useMemo(() => {
    return seoList.filter((item) => item.isSaved);
  }, [seoList]);

  const unconfiguredPages = useMemo(() => {
    return seoList.filter((item) => !item.isSaved);
  }, [seoList]);

  const filteredSeoList = useMemo(() => {
    if (!searchQuery) return savedSeoList;
    const lower = searchQuery.toLowerCase();
    return savedSeoList.filter((item) =>
      (item.label || "").toLowerCase().includes(lower) ||
      (item.path || "").toLowerCase().includes(lower) ||
      (item.meta_title || "").toLowerCase().includes(lower) ||
      (item.meta_description || "").toLowerCase().includes(lower) ||
      (item.meta_keywords || "").toLowerCase().includes(lower)
    );
  }, [savedSeoList, searchQuery]);

  const filteredConfigOptions = useMemo(() => {
    if (!configSearchQuery) return unconfiguredPages;
    const lower = configSearchQuery.toLowerCase();
    return unconfiguredPages.filter(
      (item) =>
        (item.label || "").toLowerCase().includes(lower) ||
        (item.path || "").toLowerCase().includes(lower)
    );
  }, [unconfiguredPages, configSearchQuery]);

  const selectedConfigOption = useMemo(() => {
    return unconfiguredPages.find((item) => item.key === configPageKey);
  }, [unconfiguredPages, configPageKey]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const totalPages = Math.ceil(filteredSeoList.length / itemsPerPage);
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredSeoList.slice(start, start + itemsPerPage);
  }, [filteredSeoList, currentPage]);

  const handleEditClick = (item) => {
    setEditItem(item);
    setForm({
      meta_title: item.meta_title || "",
      meta_description: item.meta_description || "",
      meta_keywords: item.meta_keywords || "",
      robots: item.robots || "index,follow"
    });
  };

  const handleOpenConfigModal = () => {
    setIsConfigModalOpen(true);
    setConfigPageKey("");
    setForm({
      meta_title: "",
      meta_description: "",
      meta_keywords: "",
      robots: "index,follow"
    });
    setConfigSearchQuery("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/seo/${encodeURIComponent(editItem.key)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page_label: editItem.label,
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
      toast.success("Meta saved successfully");
      setEditItem(null);
      fetchSavedSeos();
    } catch (err) {
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    if (!configPageKey) {
      toast.error("Please select a page to configure");
      return;
    }
    setLoading(true);
    try {
      const selectedOpt = unconfiguredPages.find((item) => item.key === configPageKey);
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/seo/${encodeURIComponent(configPageKey)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page_label: selectedOpt.label,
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
      toast.success("SEO settings configured successfully");
      setIsConfigModalOpen(false);
      fetchSavedSeos();
    } catch (err) {
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (pageKey) => {
    if (window.confirm("Are you sure you want to reset/delete this page's SEO settings?")) {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/seo/${encodeURIComponent(pageKey)}`, {
          method: "DELETE"
        });
        const data = await res.json();
        if (res.ok && data.success) {
          toast.success("Meta reset successfully");
          fetchSavedSeos();
        } else {
          toast.error("Failed to reset SEO settings");
        }
      } catch (err) {
        toast.error("Error resetting SEO settings");
      }
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleSelectConfigOption = (option) => {
    setConfigPageKey(option.key);
    setIsConfigDropdownOpen(false);
    setConfigSearchQuery("");
  };

  return (
    <div className="seo-admin-wrapper">
      <ToastContainer autoClose={1800} />
      
      <div className="seo-title-row">
        <div>
          <h1 className="seo-admin-title">SEO Settings</h1>
          <p className="seo-admin-subtitle">Manage dynamic titles, descriptions, keywords, and search engine crawling rules.</p>
        </div>
        <button className="seo-configure-btn" onClick={handleOpenConfigModal}>
          + Add Meta
        </button>
      </div>

      <div className="admin-search-container">
        <Search className="admin-search-icon" />
        <input
          type="text"
          className="admin-search-input"
          placeholder="Search configured pages..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="seo-panel">
        <div className="table-responsive">
          <table className="seo-table">
            <thead>
              <tr>
                <th style={{ width: "60px" }}>S.No</th>
                <th style={{ width: "250px" }}>Page Name</th>
                <th>Meta Title</th>
                <th>Meta Description</th>
                <th>Meta Keywords</th>
                <th style={{ width: "220px", textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedItems.length > 0 ? (
                paginatedItems.map((item, index) => {
                  const sNo = (currentPage - 1) * itemsPerPage + index + 1;
                  return (
                    <tr key={item.key}>
                      <td><strong>{sNo}.</strong></td>
                      <td>
                        <div className="seo-page-label">{item.label}</div>
                      </td>
                      <td>
                        <div className="seo-text-cell" title={item.meta_title}>
                          {item.meta_title || <span className="seo-empty-text">Not Set</span>}
                        </div>
                      </td>
                      <td>
                        <div className="seo-text-cell desc" title={item.meta_description}>
                          {item.meta_description || <span className="seo-empty-text">Not Set</span>}
                        </div>
                      </td>
                      <td>
                        <div className="seo-text-cell" title={item.meta_keywords}>
                          {item.meta_keywords || <span className="seo-empty-text">Not Set</span>}
                        </div>
                      </td>
                      <td>
                        <div className="seo-actions-cell">
                          <button
                            type="button"
                            className="seo-view-btn"
                            onClick={() => setViewItem(item)}
                          >
                            View
                          </button>
                          <button
                            type="button"
                            className="seo-edit-btn"
                            onClick={() => handleEditClick(item)}
                          >
                            Edit
                          </button>
                          {item.isSaved ? (
                            <button
                              type="button"
                              className="seo-delete-btn"
                              onClick={() => handleDelete(item.key)}
                            >
                              Delete
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="seo-delete-btn disabled"
                              disabled
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", padding: "24px" }}>
                    {searchQuery ? "No configured pages found matching search." : "No pages configured yet. Click '+ Configure Page SEO' to add one!"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="seo-pagination">
            <button
              className="seo-pagination-btn"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Prev
            </button>
            <span className="seo-pagination-info">
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="seo-pagination-btn"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {isConfigModalOpen && (
        <div className="seo-modal-overlay" onClick={() => setIsConfigModalOpen(false)}>
          <div className="seo-modal-wrapper" onClick={(e) => e.stopPropagation()}>
            <div className="seo-modal-header">
              <h2>Add New Meta Tag</h2>
              <button className="seo-close-modal-btn" onClick={() => setIsConfigModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form className="seo-form" onSubmit={handleSaveConfig}>
              <div className="seo-field-group" ref={dropdownRef}>
                <label className="seo-label-field">
                  Page Route <span className="required-asterisk">*</span>
                </label>
                <div className={`custom-select-wrapper ${isConfigDropdownOpen ? "is-open" : ""}`}>
                  <div className="custom-select-trigger seo-select-field" onClick={() => setIsConfigDropdownOpen(!isConfigDropdownOpen)}>
                    <span>
                      {selectedConfigOption ? selectedConfigOption.label : "Select Page..."}
                    </span>
                  </div>

                  {isConfigDropdownOpen && (
                    <div className="custom-select-menu">
                      <div className="custom-select-search-container" onClick={(e) => e.stopPropagation()}>
                        <Search className="custom-select-search-icon" />
                        <input
                          type="text"
                          className="custom-select-search-input"
                          placeholder="Search page..."
                          value={configSearchQuery}
                          onChange={(e) => setConfigSearchQuery(e.target.value)}
                          autoFocus
                        />
                      </div>
                      <div className="custom-select-options-list">
                        {filteredConfigOptions.length > 0 ? (
                          filteredConfigOptions.map((item) => (
                            <div
                              key={item.key}
                              className={`custom-select-option ${item.key === configPageKey ? "is-selected" : ""}`}
                              onClick={() => handleSelectConfigOption(item)}
                            >
                              <span className="option-label">{item.label}</span>
                            </div>
                          ))
                        ) : (
                          <div className="custom-select-no-results">No unconfigured pages found</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="seo-field-group">
                <label className="seo-label-field">
                  Meta Title <span className="required-asterisk">*</span>
                </label>
                <input
                  name="meta_title"
                  className="seo-input-field"
                  value={form.meta_title}
                  onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                  placeholder="Max 60 characters recommended"
                  required
                />
              </div>

              <div className="seo-field-group">
                <label className="seo-label-field">
                  Meta Description <span className="required-asterisk">*</span>
                </label>
                <textarea
                  name="meta_description"
                  className="seo-textarea-field"
                  value={form.meta_description}
                  onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                  rows={4}
                  placeholder="Max 160 characters recommended"
                  required
                />
              </div>

              <div className="seo-field-group">
                <label className="seo-label-field">
                  Meta Keywords
                </label>
                <input
                  name="meta_keywords"
                  className="seo-input-field"
                  value={form.meta_keywords}
                  onChange={(e) => setForm({ ...form, meta_keywords: e.target.value })}
                  placeholder="e.g., healthcare, clinic, doctors (comma separated)"
                />
              </div>

              <div className="seo-modal-footer">
                <button type="button" className="seo-cancel-btn" onClick={() => setIsConfigModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="seo-save-meta-btn" disabled={loading}>
                  {loading ? "Saving..." : "Save Meta Tag"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editItem && (
        <div className="seo-modal-overlay" onClick={() => setEditItem(null)}>
          <div className="seo-modal-wrapper" onClick={(e) => e.stopPropagation()}>
            <div className="seo-modal-header">
              <h2>Edit Meta Tag</h2>
              <button className="seo-close-modal-btn" onClick={() => setEditItem(null)}>
                <X size={20} />
              </button>
            </div>
            
            <form className="seo-form" onSubmit={handleSave}>
              <div className="seo-field-group">
                <label className="seo-label-field">
                  Meta Title <span className="required-asterisk">*</span>
                </label>
                <input
                  name="meta_title"
                  className="seo-input-field"
                  value={form.meta_title}
                  onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                  placeholder="Max 60 characters recommended"
                  required
                />
              </div>

              <div className="seo-field-group">
                <label className="seo-label-field">
                  Meta Description <span className="required-asterisk">*</span>
                </label>
                <textarea
                  name="meta_description"
                  className="seo-textarea-field"
                  value={form.meta_description}
                  onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                  rows={4}
                  placeholder="Max 160 characters recommended"
                  required
                />
              </div>

              <div className="seo-field-group">
                <label className="seo-label-field">
                  Meta Keywords
                </label>
                <input
                  name="meta_keywords"
                  className="seo-input-field"
                  value={form.meta_keywords}
                  onChange={(e) => setForm({ ...form, meta_keywords: e.target.value })}
                  placeholder="e.g., healthcare, clinic, doctors (comma separated)"
                />
              </div>

              <div className="seo-field-group" style={{ display: "none" }}>
                <label className="seo-label-field">
                  Robots Tag
                </label>
                <input
                  name="robots"
                  className="seo-input-field"
                  value={form.robots}
                  onChange={(e) => setForm({ ...form, robots: e.target.value })}
                />
              </div>

              <div className="seo-modal-footer">
                <button type="button" className="seo-cancel-btn" onClick={() => setEditItem(null)}>
                  Cancel
                </button>
                <button type="submit" className="seo-save-meta-btn" disabled={loading}>
                  {loading ? "Saving..." : "Save Meta Tag"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewItem && (
        <div className="seo-modal-overlay" onClick={() => setViewItem(null)}>
          <div className="seo-modal-wrapper" onClick={(e) => e.stopPropagation()}>
            <div className="seo-modal-header">
              <div>
                <h2>SEO Page Details</h2>
                <p className="seo-modal-subtitle" style={{ margin: "4px 0 0 0", color: "#64748b", fontSize: "14px" }}>
                  SEO specifications for: <strong>{viewItem.label}</strong>
                </p>
              </div>
              <button className="seo-close-modal-btn" onClick={() => setViewItem(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="seo-view-details">
              <div className="seo-view-field">
                <span className="seo-view-label">Page Label:</span>
                <span className="seo-view-value">{viewItem.label || "N/A"}</span>
              </div>
              <div className="seo-view-field">
                <span className="seo-view-label">Meta Title:</span>
                <span className="seo-view-value">{viewItem.meta_title || <span className="seo-empty-text">Not Set</span>}</span>
              </div>
              <div className="seo-view-field">
                <span className="seo-view-label">Meta Description:</span>
                <p className="seo-view-value-text">{viewItem.meta_description || <span className="seo-empty-text">Not Set</span>}</p>
              </div>
              <div className="seo-view-field">
                <span className="seo-view-label">Meta Keywords:</span>
                <span className="seo-view-value">{viewItem.meta_keywords || <span className="seo-empty-text">Not Set</span>}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
