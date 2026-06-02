import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import DeleteConfirmModal from "./DeleteConfirmModal";
import "../pages/Products/ManageProducts.css";

const slugify = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalize = (value) => value.trim().toLowerCase();
const TABLE_ITEMS_PER_PAGE = 10;

function Category() {
  const [categories, setCategories] = useState([]);
  const [subcategoriesMap, setSubcategoriesMap] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);

  const filteredCategories = categories.filter((category) => {
    const matchesDropdown = !selectedCategoryFilter || category.value === selectedCategoryFilter;
    const matchesSearch = category.label.toLowerCase().includes(searchTerm.trim().toLowerCase());
    return matchesDropdown && matchesSearch;
  });
  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / TABLE_ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safeCurrentPage - 1) * TABLE_ITEMS_PER_PAGE;
  const paginatedCategories = filteredCategories.slice(pageStartIndex, pageStartIndex + TABLE_ITEMS_PER_PAGE);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories`);
      const data = await res.json();
      setCategories(data.categories || []);
      setSubcategoriesMap(data.subcategoriesMap || {});
    } catch (err) {
      console.log(err);
      toast.error("Failed to fetch categories");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategoryFilter, searchTerm]);

  const saveCategories = async (nextCategories, nextSubMap) => {
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categories: nextCategories,
        subcategoriesMap: nextSubMap
      })
    });
    return res.ok;
  };

  const openAddModal = () => {
    setIsEditing(false);
    setEditValue("");
    setCategoryName("");
    setShowForm(true);
  };

  const openEditModal = (category) => {
    setIsEditing(true);
    setEditValue(category.value);
    setCategoryName(category.label);
    setShowForm(true);
  };

  const closeModal = () => {
    setShowForm(false);
    setIsEditing(false);
    setEditValue("");
    setCategoryName("");
  };

  const validateCategory = () => {
    const trimmed = categoryName.trim();
    if (!trimmed) {
      toast.error("Enter category name");
      return null;
    }

    const nextValue = isEditing ? editValue : slugify(trimmed);
    const duplicate = categories.some((cat) => {
      if (isEditing && cat.value === editValue) return false;
      return normalize(cat.label) === normalize(trimmed) || cat.value === nextValue;
    });

    if (duplicate) {
      toast.error("Category name already exists");
      return null;
    }

    return { value: nextValue, label: trimmed };
  };

  const handleSaveCategory = async () => {
    const validCategory = validateCategory();
    if (!validCategory) return;

    try {
      if (isEditing) {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories/${editValue}/rename`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ newLabel: validCategory.label })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          toast.error(data?.message || "Failed to update category");
          return;
        }
        toast.success("Category updated");
      } else {
        const nextCategories = [...categories, validCategory];
        const nextSubMap = { ...subcategoriesMap, [validCategory.value]: [] };
        const saved = await saveCategories(nextCategories, nextSubMap);
        if (!saved) {
          toast.error("Failed to add category");
          return;
        }
        toast.success("Category added");
      }

      closeModal();
      fetchCategories();
    } catch (err) {
      console.log(err);
      toast.error("Category save failed");
    }
  };

  const handleDeleteCategory = async (categoryValue) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories/${categoryValue}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data?.message || "Failed to delete category");
        return;
      }
      toast.success("Category deleted");
      fetchCategories();
    } catch (err) {
      console.log(err);
      toast.error("Category delete failed");
    }
  };

  return (
    <div className="cnc-page-container">
      <ToastContainer autoClose={1500} />
      <div className="cnc-title-row">
        <h2 className="cnc-page-title" style={{ margin: 0 }}>Categories</h2>
        <button type="button" className="cnc-add-product-btn" onClick={openAddModal}>
          + Add Category
        </button>
      </div>

      <div className="cnc-inline-add-box" style={{ maxWidth: "760px", marginTop: "16px" }}>
        <select
          className="cnc-inline-input"
          value={selectedCategoryFilter}
          onChange={(e) => setSelectedCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
        <input
          className="cnc-inline-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search categories"
        />
      </div>

      <div className="cnc-gallery-section" style={{ overflowX: "auto", marginTop: "30px" }}>
        <table className="cnc-products-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Category Name</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCategories.length > 0 ? (
              paginatedCategories.map((category, index) => (
                <tr key={category.value}>
                  <td>{pageStartIndex + index + 1}.</td>
                  <td>{category.label}</td>
                  <td>
                    <div className="cnc-action-buttons">
                      <button type="button" className="cnc-edit-btn" onClick={() => openEditModal(category)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="cnc-delete-btn"
                        onClick={() => setPendingDelete(() => () => handleDeleteCategory(category.value))}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" style={{ textAlign: "center" }}>
                  {searchTerm.trim() ? "No matching categories." : "No added categories."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {filteredCategories.length > TABLE_ITEMS_PER_PAGE && (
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

      {showForm && (
        <div className="cnc-modal-overlay" onClick={closeModal}>
          <div className="cnc-form-wrapper" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="cnc-close-modal-btn" onClick={closeModal}>&times;</button>
            <div className="cnc-main-card">
              <h2 className="cnc-page-title">{isEditing ? "Edit Category" : "Add Category"}</h2>
              <div className="cnc-form-group">
                <label className="cnc-form-label">Category Name</label>
                <input
                  className="cnc-inline-input"
                  style={{ width: "100%", boxSizing: "border-box" }}
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="Enter category name"
                />
              </div>
              <button type="button" className="cnc-submit-btn" onClick={handleSaveCategory}>
                {isEditing ? "Save Changes" : "Add Category"}
              </button>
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

export default Category;
