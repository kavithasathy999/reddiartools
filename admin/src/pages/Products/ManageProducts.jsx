import { useEffect, useState, useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import { FaChevronDown } from "react-icons/fa";
import { Search } from "lucide-react";
import DeleteConfirmModal from "../../components/DeleteConfirmModal";
import "./ManageProducts.css";

const seoFields = [
  "meta_title",
  "meta_description",
  "meta_keywords",
  "robots"
];

const emptySeo = {
  meta_title: "",
  meta_description: "",
  meta_keywords: "",
  robots: "index,follow"
};

const exploreProductTypes = [
  { value: "", label: "None" },
  { value: "recent", label: "Recent" },
  { value: "bestSeller", label: "Best Seller" },
  { value: "top", label: "Top" },
  { value: "newArrivals", label: "New Arrivals" },
  { value: "topRating", label: "Top Rating" }
];

const MAX_IMAGE_SIZE = 3 * 1024 * 1024;
const EXPLORE_PRODUCT_LIMIT = 8;
const MAX_SUMMARY_LENGTH = 350;
const TABLE_ITEMS_PER_PAGE = 10;

const slugify = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalize = (value) => value.trim().toLowerCase();

function ManageProducts() {
  const [categories, setCategories] = useState([]);
  const [subcategoriesMap, setSubcategoriesMap] = useState({});
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [toolName, setToolName] = useState("");
  const [summaryNote, setSummaryNote] = useState("");
  const [exploreType, setExploreType] = useState("");
  const [seoForm, setSeoForm] = useState(emptySeo);
  const [imageFile, setImageFile] = useState(null);
  const [savedImages, setSavedImages] = useState([]);
  const [filterCatOpen, setFilterCatOpen] = useState(false);
  const [filterSubOpen, setFilterSubOpen] = useState(false);
  const [modalCatOpen, setModalCatOpen] = useState(false);
  const [subOpen, setSubOpen] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [newSubcategory, setNewSubcategory] = useState("");
  const [showAddSub, setShowAddSub] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [currentImage, setCurrentImage] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewItem, setViewItem] = useState(null);

  const filterCatRef = useRef(null);
  const filterSubRef = useRef(null);
  const modalCatRef = useRef(null);
  const modalSubRef = useRef(null);

  const filterSubcategories = selectedCategory
    ? subcategoriesMap[selectedCategory] || []
    : Array.from(new Set(Object.values(subcategoriesMap).flat()));

  const filteredImages = savedImages.filter((item) => {
    const matchesCategory = !selectedCategory || item.category_type === selectedCategory;
    const matchesSubcategory = !selectedSubcategory || item.subcategory === selectedSubcategory;
    const matchesSearch = !searchQuery ||
      (item.tool_name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.summary_note || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.subcategory || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSubcategory && matchesSearch;
  });
  const totalPages = Math.max(1, Math.ceil(filteredImages.length / TABLE_ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safeCurrentPage - 1) * TABLE_ITEMS_PER_PAGE;
  const paginatedImages = filteredImages.slice(pageStartIndex, pageStartIndex + TABLE_ITEMS_PER_PAGE);

  const getExploreTypeCount = (type, excludeId = null) =>
    savedImages.filter((item) => item.explore_type === type && item.id !== excludeId).length;

  const getExploreTypeDisplayCount = (type) =>
    savedImages.filter((item) => item.explore_type === type).length;

    const fetchImages = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/all`);
            const data = await res.json();
            setSavedImages(data);
        } catch (err) {
            console.log(err);
        }
    };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterCatRef.current && !filterCatRef.current.contains(e.target)) {
        setFilterCatOpen(false);
      }
      if (filterSubRef.current && !filterSubRef.current.contains(e.target)) {
        setFilterSubOpen(false);
      }
      if (modalCatRef.current && !modalCatRef.current.contains(e.target)) {
        setModalCatOpen(false);
      }
      if (modalSubRef.current && !modalSubRef.current.contains(e.target)) {
        setSubOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    fetchImages();
  }, [category]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedSubcategory, searchQuery]);

  const fetchCustomCategories = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories`);
      const data = await res.json();
      const newCats = data.categories || [];
      const newSubMap = data.subcategoriesMap || {};
      setCategories(newCats);
      setSubcategoriesMap(newSubMap);
      setCategory((current) => current || newCats[0]?.value || "");
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchCustomCategories();
  }, []);

  const saveCustomCategories = async (updatedCategories, updatedSubMap) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categories: updatedCategories, subcategoriesMap: updatedSubMap })
      });
      return res.ok;
    } catch (err) {
      console.log(err);
      return false;
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return toast.error("Enter category name");
    const categoryLabel = newCategory.trim();
    const id = slugify(categoryLabel);
    const alreadyExists = categories.some(
      (cat) => cat.value === id || normalize(cat.label) === normalize(categoryLabel)
    );
    if (alreadyExists) {
      toast.error("Category name already exists");
      return;
    }
    const newCats = [...categories, { value: id, label: categoryLabel }];
    const newSubMap = { ...subcategoriesMap, [id]: [] };
    const saved = await saveCustomCategories(newCats, newSubMap);
    if (!saved) {
      toast.error("Category save failed");
      return;
    }
    setCategories(newCats);
    setSubcategoriesMap(newSubMap);
    setCategory(id);
    setSubcategory("");
    setNewCategory("");
    setShowAddCategory(false);
    toast.success("Category added");
  };

  const handleAddSubcategory = async () => {
    if (!category) return toast.error("Select category");
    if (!newSubcategory.trim()) return toast.error("Enter subcategory");
    const subcategoryName = newSubcategory.trim();
    const alreadyExists = (subcategoriesMap[category] || []).some(
      (sub) => normalize(sub) === normalize(subcategoryName)
    );
    if (alreadyExists) {
      toast.error("Subcategory name already exists in this category");
      return;
    }
    const newSubMap = {
      ...subcategoriesMap,
      [category]: [...(subcategoriesMap[category] || []), subcategoryName],
    };
    const saved = await saveCustomCategories(categories, newSubMap);
    if (!saved) {
      toast.error("Subcategory save failed");
      return;
    }
    setSubcategoriesMap(newSubMap);
    setSubcategory(subcategoryName);
    setNewSubcategory("");
    setShowAddSub(false);
    toast.success("Subcategory added");
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Only image files are allowed");
      setImageFile(null);
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image size must be 3MB or below");
      setImageFile(null);
      e.target.value = "";
      return;
    }
    setImageFile(file);
  };

    const handleEditClick = (product) => {
        setIsEditing(true);
        setEditId(product.id);
        setCategory(product.category_type || "");
        setSubcategory(product.subcategory || "");
        setToolName(product.tool_name || "");
        setSummaryNote(product.summary_note || "");
        setExploreType(product.explore_type || "");
        setSeoForm({
            meta_title: product.meta_title || "",
            meta_description: product.meta_description || "",
            meta_keywords: product.meta_keywords || "",
            robots: product.robots || "index,follow"
        });
        setImageFile(null);
        setCurrentImage(product.product_image || "");
        setShowForm(true);
    };

    const closeProductForm = () => {
        setShowForm(false);
        setIsEditing(false);
        setEditId(null);
        setCategory(categories[0]?.value || "");
        setSubcategory("");
        setToolName("");
        setSummaryNote("");
        setExploreType("");
        setSeoForm(emptySeo);
        setImageFile(null);
        setCurrentImage("");
    };

    const handleSubmit = async () => {
        if (!category || !subcategory || !toolName.trim() || !summaryNote.trim() || (!isEditing && !imageFile)) {
            toast.error("Please fill all required fields");
            return;
        }
        if (summaryNote.trim().length > MAX_SUMMARY_LENGTH) {
            toast.error(`Summary note must be ${MAX_SUMMARY_LENGTH} characters or below`);
            return;
        }
        if (exploreType && getExploreTypeCount(exploreType, isEditing ? editId : null) >= EXPLORE_PRODUCT_LIMIT) {
            const selectedType = exploreProductTypes.find((type) => type.value === exploreType)?.label || "selected type";
            toast.error(`Maximum ${EXPLORE_PRODUCT_LIMIT} products only allowed for ${selectedType}`);
            return;
        }
        const formData = new FormData();
        formData.append("category_type", category);
        formData.append("subcategory", subcategory);
        formData.append("tool_name", toolName);
        formData.append("summary_note", summaryNote);
        formData.append("explore_type", exploreType);
        seoFields.forEach((field) => formData.append(field, seoForm[field] || ""));
        if (imageFile) {
            formData.append("product_images", imageFile);
        }
        try {
            let res;
            if (isEditing) {
                res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/edit/${editId}/${category}`, {
                    method: "PUT",
                    body: formData,
                });
            } else {
                res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/add/${category}`, {
                    method: "POST",
                    body: formData,
                });
            }
            const data = await res.json();
            if (data.success) {
            toast.success(isEditing ? "Updated successfully!" : "Uploaded successfully!");
            setImageFile(null);
            setCategory(categories[0]?.value || "");
            setSubcategory("");
            setToolName("");
            setSummaryNote("");
            setExploreType("");
            setSeoForm(emptySeo);
            setShowForm(false);
            setIsEditing(false);
            setEditId(null);
            setCurrentImage("");
            fetchImages();
            } else {
            toast.error(data.message || data.error || "Action Failed");
            }
        } catch {
            toast.error("Action Failed");
        }
    };

    const handleDelete = async (id) => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/delete/${id}`, {
            method: "DELETE",
            });
            const data = await res.json();
            if (data.success) {
            toast.success("Deleted");
            fetchImages();
            }
        } catch {
            toast.error("Delete Failed");
        }
    };

  return (
    <div className="cnc-page-container">
      <ToastContainer autoClose={1500} />
      <div className="cnc-title-row">
        <h2 className="cnc-page-title" style={{ margin: 0 }}>Manage Products</h2>
        <button 
          className="cnc-add-product-btn" 
          onClick={() => {
            if (showForm) {
                closeProductForm();
            } else {
                setShowForm(true);
            }
          }}
        >
          {showForm ? "Close Form" : "+ Add Products"}
        </button>
      </div>

      <div className="cnc-inline-add-box" style={{ marginTop: "20px", maxWidth: "820px", alignItems: "flex-start" }}>
        <div className="cnc-form-group" style={{ flex: 1 }}>
          <label className="cnc-form-label">Category</label>
          <div className="custom-dropdown" ref={filterCatRef}>
            <div className="custom-dropdown-selected" onClick={() => setFilterCatOpen(!filterCatOpen)}>
              <span>{selectedCategory ? (categories.find(c => c.value === selectedCategory)?.label || selectedCategory) : "All Categories"}</span>
              <FaChevronDown
                className={`dropdown-arrow ${filterCatOpen ? "open" : ""}`}
              />
            </div>
            {filterCatOpen && (
              <div className="custom-dropdown-menu">
                <div
                  className="custom-dropdown-item"
                  onClick={() => {
                    setSelectedCategory("");
                    setSelectedSubcategory("");
                    setFilterCatOpen(false);
                  }}
                >
                  <span className="dropdown-text">All Categories</span>
                </div>
                {categories.map((cat, i) => (
                  <div
                    className="custom-dropdown-item"
                    key={i}
                    onClick={() => {
                      setSelectedCategory(cat.value);
                      setSelectedSubcategory("");
                      setFilterCatOpen(false);
                    }}
                  >
                    <span className="dropdown-text">{cat.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="cnc-form-group" style={{ flex: 1 }}>
          <label className="cnc-form-label">Subcategory</label>
          <div className="custom-dropdown" ref={filterSubRef}>
            <div className="custom-dropdown-selected" onClick={() => setFilterSubOpen(!filterSubOpen)}>
              <span>{selectedSubcategory || "All Subcategories"}</span>
              <FaChevronDown
                className={`dropdown-arrow ${filterSubOpen ? "open" : ""}`}
              />
            </div>
            {filterSubOpen && (
              <div className="custom-dropdown-menu">
                <div
                  className="custom-dropdown-item"
                  onClick={() => {
                    setSelectedSubcategory("");
                    setFilterSubOpen(false);
                  }}
                >
                  <span className="dropdown-text">All Subcategories</span>
                </div>
                {filterSubcategories.length === 0 ? (
                  <div className="custom-dropdown-item empty-msg">No subcategories found.</div>
                ) : (
                  filterSubcategories.map((sub) => (
                    <div
                      className="custom-dropdown-item"
                      key={sub}
                      onClick={() => {
                        setSelectedSubcategory(sub);
                        setFilterSubOpen(false);
                      }}
                    >
                      <span className="dropdown-text">{sub}</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        <div className="cnc-form-group" style={{ flex: 1 }}>
          <label className="cnc-form-label">Search Products</label>
          <div className="custom-dropdown-selected" style={{ cursor: "text", boxSizing: "border-box", margin: 0, width: "100%" }}>
            <Search className="admin-search-icon" style={{ marginRight: "8px", color: "#98a2b3", width: "16px", height: "16px", flexShrink: 0 }} />
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                height: "100%",
                border: "none",
                outline: "none",
                padding: 0,
                fontSize: "14px",
                color: "#182230",
                background: "transparent",
                boxShadow: "none"
              }}
            />
          </div>
        </div>
      </div>

      {savedImages.length > 0 && (
        <div className="cnc-gallery-section" style={{ overflowX: "auto" }}>
          <h3 className="cnc-form-label" style={{ fontSize: "18px", marginBottom: "15px" }}>Uploaded Products</h3>
          <table className="cnc-products-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Image</th>
                <th>Category</th>
                <th>Subcategory</th>
                <th>Tool Name</th>
                <th>Summary Note</th>
                <th>Explore Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedImages.length > 0 ? (
              paginatedImages.map((item,index) => (
                <tr key={item.id}>
                  <td>{pageStartIndex + index + 1}.</td>
                  <td>
                    <img 
                      className="cnc-table-img" 
                      src={`${import.meta.env.VITE_API_BASE_URL}${item.product_image}`} 
                      alt={item.subcategory} 
                    />
                  </td>
                  <td>{categories.find(c => c.value === item.category_type)?.label || item.category_type}</td>
                  <td>{item.subcategory}</td>
                  <td>{item.tool_name}</td>
                  <td className="cnc-summary-td" title={item.summary_note}>{item.summary_note}</td>
                  <td>
                    {exploreProductTypes.find((type) => type.value === item.explore_type)?.label || "-"}
                  </td>
                  <td>
                    <div className="cnc-action-buttons">
                      <button className="cnc-view-btn" onClick={() => setViewItem(item)}>View</button>
                      <button className="cnc-edit-btn" onClick={() => handleEditClick(item)}>Edit</button>
                      <button
                        className="cnc-delete-btn"
                        onClick={() =>
                          setPendingDelete(() => () => handleDelete(item.id))
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: "center" }}>
                    No matching products.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {filteredImages.length > TABLE_ITEMS_PER_PAGE && (
            <div className="cnc-pagination">
              <button
                type="button"
                className="cnc-pagination-btn"
                disabled={safeCurrentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              >
                Previous
              </button>
              <span className="cnc-pagination-info">
                Page {safeCurrentPage} of {totalPages}
              </span>
              <button
                type="button"
                className="cnc-pagination-btn"
                disabled={safeCurrentPage === totalPages}
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {showForm && (
        <div className="cnc-modal-overlay" onClick={closeProductForm}>
          <div className="cnc-form-wrapper" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="cnc-close-modal-btn" onClick={closeProductForm}>&times;</button>
            <div className="cnc-main-card">
              <h2 className="cnc-page-title">{isEditing ? "Edit Product" : "Manage Products"}</h2>
              <p className="cnc-page-subtitle">{isEditing ? "Update your product details below" : "Add products by category and subcategory"}</p>
        <div className="cnc-form-group">
          <div className="cnc-add-row">
            <label className="cnc-form-label">Category</label>
            <button 
              type="button"
              className="cnc-add-btn" 
              onClick={() => setShowAddCategory(!showAddCategory)}
              title="Add New Category"
            >
              {showAddCategory ? "✕" : "+"}
            </button>
          </div>

          {showAddCategory && (
            <div className="cnc-inline-add-box">
              <input
                className="cnc-inline-input"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Enter new category name"
              />
              <button type="button" className="cnc-inline-btn" onClick={handleAddCategory}>Add</button>
            </div>
          )}

            <div className="custom-dropdown" ref={modalCatRef}>
                <div className="custom-dropdown-selected" onClick={() => setModalCatOpen((prev) => !prev)}>
                    <span>
                    {categories.find((c) => c.value === category)?.label || "Select Category"}
                    </span>
                    <FaChevronDown className={`dropdown-arrow ${modalCatOpen ? "open" : ""}`} />
                </div>

            {modalCatOpen && (
              <div className="custom-dropdown-menu">
                {categories.map((cat) => (
                  <div className="custom-dropdown-item" key={cat.value}>
                    <span
                        className="dropdown-text"
                        onClick={() => {
                            setCategory(cat.value);
                            setSubcategory("");
                            setModalCatOpen(false);
                        }}
                    >
                      {cat.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="cnc-form-group">
          <div className="cnc-add-row">
            <label className="cnc-form-label">Subcategory</label>
            <button 
              type="button"
              className="cnc-add-btn" 
              onClick={() => setShowAddSub(!showAddSub)}
              title="Add New Subcategory"
            >
              {showAddSub ? "✕" : "+"}
            </button>
          </div>

          {showAddSub && (
            <div className="cnc-inline-add-box">
              <input
                className="cnc-inline-input"
                value={newSubcategory}
                onChange={(e) => setNewSubcategory(e.target.value)}
                placeholder="Enter new subcategory name"
              />
              <button type="button" className="cnc-inline-btn" onClick={handleAddSubcategory}>Add</button>
            </div>
          )}

          <div className="custom-dropdown" ref={modalSubRef}>
            <div className="custom-dropdown-selected" onClick={() => setSubOpen((prev) => !prev)}>
                <span>{subcategory || "Choose Subcategory"}</span>
                <FaChevronDown className={`dropdown-arrow ${subOpen ? "open" : ""}`} />
            </div>

            {subOpen && (
              <div className="custom-dropdown-menu">
                {(subcategoriesMap[category] || []).length === 0 ? (
                  <div className="custom-dropdown-item empty-msg">No subcategories found. Add one!</div>
                ) : (
                  (subcategoriesMap[category] || []).map((sub) => (
                    <div className="custom-dropdown-item" key={sub}>
                      <span
                        className="dropdown-text"
                        onClick={() => {
                          setSubcategory(sub);
                          setSubOpen(false);
                        }}
                      >
                        {sub}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        <div className="cnc-form-group">
          <label className="cnc-form-label">
            {isEditing ? "Product Image" : "Product Image"} <span className="cnc-required"></span>
          </label>
          <div className="cnc-file-upload-box">
            <input 
              type="file" 
              accept="image/*"
              onChange={handleImageChange}
              className="cnc-file-input"
              id="product-image"
            />
            <label htmlFor="product-image" className="cnc-file-upload-label">
              <div className="cnc-upload-icon"></div>
              {imageFile ? (
                <span className="cnc-upload-text">{imageFile.name}</span>
              ) : (
                <span className="cnc-upload-text">
                  {isEditing ? "Click to change image" : "Click to browse or drag and drop"}
                </span>
              )}
              <span className="cnc-upload-hint"> PNG, JPG up to 3MB</span>
            </label>
          </div>
        </div>

        <div className="cnc-form-group">
          <label className="cnc-form-label">Tool Name</label>
          <input
            className="cnc-inline-input"
            style={{ width: "100%", boxSizing: "border-box" }}
            value={toolName}
            onChange={(e) => setToolName(e.target.value)}
            placeholder="Enter tool name"
          />
        </div>

        <div className="cnc-form-group">
          <label className="cnc-form-label">Summary Note</label>
          <textarea
            className="cnc-inline-input cnc-textarea"
            value={summaryNote}
            onChange={(e) => setSummaryNote(e.target.value)}
            placeholder="Enter a short summary or description"
            rows={3}
            maxLength={MAX_SUMMARY_LENGTH}
          />
          <div className="cnc-char-count">
            {summaryNote.length}/{MAX_SUMMARY_LENGTH}
          </div>
        </div>

        <div className="cnc-form-group">
          <label className="cnc-form-label">Explore Products</label>
          <div className="cnc-radio-group">
            {exploreProductTypes.map((type) => {
              const displayCount = type.value ? getExploreTypeDisplayCount(type.value) : 0;
              const availableCount = type.value ? getExploreTypeCount(type.value, isEditing ? editId : null) : 0;
              const isLimitReached = Boolean(type.value) && availableCount >= EXPLORE_PRODUCT_LIMIT && exploreType !== type.value;
              return (
              <label className="cnc-radio-option" key={type.value || "none"}>
                <input
                  type="radio"
                  name="explore-type"
                  value={type.value}
                  checked={exploreType === type.value}
                  disabled={isLimitReached}
                  onChange={(e) => setExploreType(e.target.value)}
                />
                <span>
                  {type.label}
                  {type.value ? ` (${Math.min(displayCount, EXPLORE_PRODUCT_LIMIT)}/${EXPLORE_PRODUCT_LIMIT})` : ""}
                </span>
              </label>
              );
            })}
          </div>
        </div>

        <div className="cnc-form-group">
          <label className="cnc-form-label">Meta Title</label>
          <input
            className="cnc-inline-input"
            style={{ width: "100%", boxSizing: "border-box" }}
            value={seoForm.meta_title}
            onChange={(e) => setSeoForm({ ...seoForm, meta_title: e.target.value })}
            placeholder="SEO page title"
          />
        </div>

        <div className="cnc-form-group">
          <label className="cnc-form-label">Meta Description</label>
          <textarea
            className="cnc-inline-input cnc-textarea"
            value={seoForm.meta_description}
            onChange={(e) => setSeoForm({ ...seoForm, meta_description: e.target.value })}
            placeholder="SEO search description"
            rows={3}
          />
        </div>

        <div className="cnc-form-group">
          <label className="cnc-form-label">Meta Keywords</label>
          <input
            className="cnc-inline-input"
            style={{ width: "100%", boxSizing: "border-box" }}
            value={seoForm.meta_keywords}
            onChange={(e) => setSeoForm({ ...seoForm, meta_keywords: e.target.value })}
            placeholder="keyword one, keyword two"
          />
        </div>

        <div className="cnc-form-group" style={{display: "none"}}>
          <label className="cnc-form-label">Robots</label>
          <input
            className="cnc-inline-input"
            style={{ width: "100%", boxSizing: "border-box" }}
            value={seoForm.robots}
            onChange={(e) => setSeoForm({ ...seoForm, robots: e.target.value })}
            placeholder="index,follow"
          />
        </div>
            {(currentImage || imageFile) && (
              <div className="cnc-image-preview-block">
                <label className="cnc-form-label">
                  {isEditing ? "Image Preview" : "Selected Products"}
                </label>
                <div className="cnc-image-preview-box">
                  <img
                    src={
                      imageFile
                        ? URL.createObjectURL(imageFile)
                        : `${import.meta.env.VITE_API_BASE_URL}${currentImage}`
                    }
                    alt={toolName || "Product preview"}
                  />
                </div>
              </div>
            )}
            <button className="cnc-submit-btn" onClick={handleSubmit}>
              {isEditing ? "Save Changes" : "Upload Product"}
            </button>
          </div>
        </div>
      </div>
      )}
      {viewItem && (
        <div className="cnc-modal-overlay" onClick={() => setViewItem(null)}>
          <div className="cnc-form-wrapper" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="cnc-close-modal-btn" onClick={() => setViewItem(null)}>&times;</button>
            <div className="cnc-main-card">
              <h2 className="cnc-page-title">Product Details</h2>
              <p className="cnc-page-subtitle">Read-only view of the product details</p>
              <div className="cnc-view-details">
                <div className="cnc-view-field">
                  <span className="cnc-view-label">Tool Name:</span>
                  <span className="cnc-view-value">{viewItem.tool_name || "N/A"}</span>
                </div>
                <div className="cnc-view-field">
                  <span className="cnc-view-label">Category:</span>
                  <span className="cnc-view-value">
                    {categories.find(c => c.value === viewItem.category_type)?.label || viewItem.category_type || "N/A"}
                  </span>
                </div>
                <div className="cnc-view-field">
                  <span className="cnc-view-label">Subcategory:</span>
                  <span className="cnc-view-value">{viewItem.subcategory || "N/A"}</span>
                </div>
                <div className="cnc-view-field">
                  <span className="cnc-view-label">Explore Type:</span>
                  <span className="cnc-view-value">
                    {exploreProductTypes.find((type) => type.value === viewItem.explore_type)?.label || "None"}
                  </span>
                </div>
                <div className="cnc-view-field">
                  <span className="cnc-view-label">Summary Note:</span>
                  <p className="cnc-view-value-text">{viewItem.summary_note || "N/A"}</p>
                </div>
                <div className="cnc-view-field">
                  <span className="cnc-view-label">SEO Meta Title:</span>
                  <span className="cnc-view-value">{viewItem.meta_title || "N/A"}</span>
                </div>
                <div className="cnc-view-field">
                  <span className="cnc-view-label">SEO Meta Description:</span>
                  <p className="cnc-view-value-text">{viewItem.meta_description || "N/A"}</p>
                </div>
                <div className="cnc-view-field">
                  <span className="cnc-view-label">SEO Meta Keywords:</span>
                  <span className="cnc-view-value">{viewItem.meta_keywords || "N/A"}</span>
                </div>
                <div className="cnc-view-field">
                  <span className="cnc-view-label">Product Image:</span>
                  <div className="cnc-image-preview-box cnc-view-image-preview">
                    <img src={`${import.meta.env.VITE_API_BASE_URL}${viewItem.product_image}`} alt={viewItem.tool_name} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <DeleteConfirmModal
        isOpen={Boolean(pendingDelete)}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          const deleteAction = pendingDelete;
          setPendingDelete(null);
          deleteAction?.();
        }}
      />
    </div>
  );
}

export default ManageProducts;
