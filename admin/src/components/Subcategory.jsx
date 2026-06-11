import { useEffect, useMemo, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import { Search } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";
import DeleteConfirmModal from "./DeleteConfirmModal";
import "../pages/Products/ManageProducts.css";

const normalize = (value) => value.trim().toLowerCase();
const TABLE_ITEMS_PER_PAGE = 10;

function Subcategory() {
  const [categories, setCategories] = useState([]);
  const [subcategoriesMap, setSubcategoriesMap] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editSubcategory, setEditSubcategory] = useState("");
  const [subcategoryName, setSubcategoryName] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [subcategoryFilter, setSubcategoryFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const subcategoryRows = useMemo(() => {
    return Object.entries(subcategoriesMap).flatMap(([categoryValue, subs]) =>
      (subs || []).map((sub) => ({
        categoryValue,
        categoryName: categories.find((cat) => cat.value === categoryValue)?.label || categoryValue,
        subcategoryName: sub
      }))
    );
  }, [categories, subcategoriesMap]);

  const subcategoryFilterOptions = useMemo(() => {
    return subcategoryRows.filter((row) => !categoryFilter || row.categoryValue === categoryFilter);
  }, [categoryFilter, subcategoryRows]);

  const filteredSubcategoryRows = useMemo(() => {
    return subcategoryRows.filter((row) => {
      const matchesCategory = !categoryFilter || row.categoryValue === categoryFilter;
      const matchesSubcategory =
        !subcategoryFilter || `${row.categoryValue}||${row.subcategoryName}` === subcategoryFilter;
      const matchesSearch = !searchQuery ||
        (row.subcategoryName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (row.categoryName || "").toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSubcategory && matchesSearch;
    });
  }, [categoryFilter, subcategoryFilter, subcategoryRows, searchQuery]);
  const totalPages = Math.max(1, Math.ceil(filteredSubcategoryRows.length / TABLE_ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safeCurrentPage - 1) * TABLE_ITEMS_PER_PAGE;
  const paginatedSubcategoryRows = filteredSubcategoryRows.slice(
    pageStartIndex,
    pageStartIndex + TABLE_ITEMS_PER_PAGE
  );

  const fetchSubcategories = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories`);
      const data = await res.json();
      setCategories(data.categories || []);
      setSubcategoriesMap(data.subcategoriesMap || {});
    } catch (err) {
      console.log(err);
      toast.error("Failed to fetch subcategories");
    }
  };

  useEffect(() => {
    fetchSubcategories();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter, subcategoryFilter, searchQuery]);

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

  const closeModal = () => {
    setShowForm(false);
    setIsEditing(false);
    setEditCategory("");
    setEditSubcategory("");
    setSubcategoryName("");
    setSelectedCategory("");
  };

  const openAddModal = () => {
    setIsEditing(false);
    setSelectedCategory(categories[0]?.value || "");
    setSubcategoryName("");
    setShowForm(true);
  };

  const openEditModal = (row) => {
    setIsEditing(true);
    setSelectedCategory(row.categoryValue);
    setEditCategory(row.categoryValue);
    setEditSubcategory(row.subcategoryName);
    setSubcategoryName(row.subcategoryName);
    setShowForm(true);
  };

  const validateSubcategory = () => {
    const trimmed = subcategoryName.trim();
    if (!selectedCategory) {
      toast.error("Select category");
      return null;
    }
    if (!trimmed) {
      toast.error("Enter subcategory name");
      return null;
    }

    const existingSubs = [
      ...(subcategoriesMap[selectedCategory] || [])
    ];
    const duplicate = existingSubs.some((sub) => {
      if (isEditing && selectedCategory === editCategory && sub === editSubcategory) return false;
      return normalize(sub) === normalize(trimmed);
    });

    if (duplicate) {
      toast.error("Subcategory name already exists in this category");
      return null;
    }

    return trimmed;
  };

  const handleSaveSubcategory = async () => {
    const validSubcategory = validateSubcategory();
    if (!validSubcategory) return;

    try {
      if (isEditing) {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories/${editCategory}/subcategory/${encodeURIComponent(editSubcategory)}/rename`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ newSubcategory: validSubcategory })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          toast.error(data?.message || "Failed to update subcategory");
          return;
        }
        toast.success("Subcategory updated");
      } else {
        const nextSubMap = {
          ...subcategoriesMap,
          [selectedCategory]: [...(subcategoriesMap[selectedCategory] || []), validSubcategory]
        };
        const saved = await saveCategories(categories, nextSubMap);
        if (!saved) {
          toast.error("Failed to add subcategory");
          return;
        }
        toast.success("Subcategory added");
      }

      closeModal();
      fetchSubcategories();
    } catch (err) {
      console.log(err);
      toast.error("Subcategory save failed");
    }
  };

  const handleDeleteSubcategory = async (row) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories/${row.categoryValue}/subcategory/${encodeURIComponent(row.subcategoryName)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data?.message || "Failed to delete subcategory");
        return;
      }
      toast.success("Subcategory deleted");
      fetchSubcategories();
    } catch (err) {
      console.log(err);
      toast.error("Subcategory delete failed");
    }
  };

  return (
    <div className="cnc-page-container">
      <ToastContainer autoClose={1500} />
      <div className="cnc-title-row">
        <h2 className="cnc-page-title" style={{ margin: 0 }}>Subcategories</h2>
        <button type="button" className="cnc-add-product-btn" onClick={openAddModal}>
          + SubCategory
        </button>
      </div>

      <div className="admin-search-container">
        <Search className="admin-search-icon" />
        <input
          type="text"
          className="admin-search-input"
          placeholder="Search subcategory..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="cnc-inline-add-box" style={{ maxWidth: "760px", marginTop: "16px" }}>
        <select
          className="cnc-inline-input"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setSubcategoryFilter("");
          }}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
        <select
          className="cnc-inline-input"
          value={subcategoryFilter}
          onChange={(e) => setSubcategoryFilter(e.target.value)}
        >
          <option value="">All Subcategories</option>
          {subcategoryFilterOptions.map((row) => (
            <option
              key={`${row.categoryValue}-${row.subcategoryName}`}
              value={`${row.categoryValue}||${row.subcategoryName}`}
            >
              {categoryFilter ? row.subcategoryName : `${row.categoryName} - ${row.subcategoryName}`}
            </option>
          ))}
        </select>
      </div>

      <div className="cnc-gallery-section" style={{ overflowX: "auto", marginTop: "30px" }}>
        <table className="cnc-products-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Category Name</th>
              <th>Subcategory Name</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSubcategoryRows.length > 0 ? (
              paginatedSubcategoryRows.map((row, index) => (
                <tr key={`${row.categoryValue}-${row.subcategoryName}`}>
                  <td>{pageStartIndex + index + 1}.</td>
                  <td>{row.categoryName}</td>
                  <td>{row.subcategoryName}</td>
                  <td>
                    <div className="cnc-action-buttons">
                      <button type="button" className="cnc-edit-btn" onClick={() => openEditModal(row)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="cnc-delete-btn"
                        onClick={() => setPendingDelete(() => () => handleDeleteSubcategory(row))}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>No matching subcategories.</td>
              </tr>
            )}
          </tbody>
        </table>
        {filteredSubcategoryRows.length > TABLE_ITEMS_PER_PAGE && (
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
              <h2 className="cnc-page-title">{isEditing ? "Edit Subcategory" : "Add Subcategory"}</h2>
              <div className="cnc-form-group">
                <label className="cnc-form-label">Category Name</label>
                <select
                  className="cnc-inline-input"
                  value={selectedCategory}
                  disabled={isEditing}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {categories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="cnc-form-group">
                <label className="cnc-form-label">Subcategory Name</label>
                <input
                  className="cnc-inline-input"
                  style={{ width: "100%", boxSizing: "border-box" }}
                  value={subcategoryName}
                  onChange={(e) => setSubcategoryName(e.target.value)}
                  placeholder="Enter subcategory name"
                />
              </div>
              <button type="button" className="cnc-submit-btn" onClick={handleSaveSubcategory}>
                {isEditing ? "Save Changes" : "Add Subcategory"}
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

export default Subcategory;
