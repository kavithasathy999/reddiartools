import { useState, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import { ToastContainer } from "react-toastify";
import { Search } from "lucide-react";
import DeleteConfirmModal from "../DeleteConfirmModal";
import "./Brands.css";

const MAX_IMAGE_SIZE = 3 * 1024 * 1024;

function Brands() {
  const [brandName, setBrandName] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [brands, setBrands] = useState([]);
  const [editId, setEditId] = useState(null);
  const [existingImage, setExistingImage] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewItem, setViewItem] = useState(null);

  const filteredBrands = useMemo(() => {
    if (!searchQuery) return brands;
    const lower = searchQuery.toLowerCase();
    return brands.filter((brand) =>
      (brand.brand_name || "").toLowerCase().includes(lower)
    );
  }, [brands, searchQuery]);

  const fetchBrands = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/brands`);
      const data = await response.json();
      setBrands(data.sort((a, b) => a.id - b.id));
    } catch (err) {
      console.log("Error fetching brands:", err);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Only image files are allowed");
      toast.error("Only image files are allowed");
      setPreview(null);
      setImageFile(null);
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError("Image size must be less than or equal to 3MB");
      toast.error("Image size must be less than or equal to 3MB");
      setPreview(null);
      setImageFile(null);
      e.target.value = "";
      return;
    }
    setError("");
    setImageFile(file);
    const imageUrl = URL.createObjectURL(file);
    setPreview(imageUrl);
  };

  const getBrandImageUrl = (imagePath) => {
    if (!imagePath) return "";
    if (imagePath.startsWith("http")) return imagePath;
    return `${import.meta.env.VITE_API_BASE_URL}${imagePath}`;
  };

  const resetForm = () => {
    setBrandName("");
    setImageFile(null);
    setPreview(null);
    setExistingImage("");
    setEditId(null);
    setError("");
  };

  const openAddModal = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditModal = (brand) => {
    setBrandName(brand.brand_name || "");
    setImageFile(null);
    setExistingImage(brand.brand_image || "");
    setPreview(getBrandImageUrl(brand.brand_image));
    setEditId(brand.id);
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!brandName || (!editId && !imageFile)) {
      setError("Please fill all fields");
      toast.warning("Please fill all fields");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("brand_name", brandName);
      if (imageFile) {
        formData.append("brand_image", imageFile);
      } else {
        formData.append("existingImage", existingImage);
      }
      const response = await fetch(
        editId
          ? `${import.meta.env.VITE_API_BASE_URL}/api/brands/${editId}`
          : `${import.meta.env.VITE_API_BASE_URL}/api/brands/add`,
        {
          method: editId ? "PUT" : "POST",
          body: formData,
        }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        setError(data?.message || "Something went wrong");
        toast.error(data?.message || "Something went wrong");
        return;
      }
      toast.success(editId ? "Brand Updated Successfully" : "Brand Added Successfully");
      resetForm();
      setShowForm(false);
      fetchBrands();
    } catch (err) {
      console.log(err);
      setError("Something went wrong");
      toast.error("Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/brands/${id}`,
        { method: "DELETE" }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        toast.error(data?.message || "Delete failed");
        return;
      }
      toast.success("Brand Deleted Successfully");
      fetchBrands();
    } catch (err) {
      console.log(err);
      toast.error("Delete failed");
    }
  };

  return (
    <div className="brands-container container-fluid">
      <ToastContainer position="top-right" autoClose={1500} />
      <div className="brands-title-row">
        <h2 className="brands-title">Brands Management</h2>
        <button 
          className="brands-add-btn" 
          onClick={openAddModal}
        >
          + Add Brands
        </button>
      </div>

      <div className="admin-search-container">
        <Search className="admin-search-icon" />
        <input
          type="text"
          className="admin-search-input"
          placeholder="Search brand..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="brands-display-section">
        <div className="brands-header" style={{ marginBottom: "15px" }}>
          <p className="brands-subtitle">Live brands Workspace</p>
        </div>
        <div className="brands-table-container">
          <table className="brands-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Brand Logo</th>
                <th>Brand Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBrands.length > 0 ? (
                filteredBrands.map((brand) => {
                  const originalIndex = brands.findIndex((b) => b.id === brand.id);
                  const displayIndex = originalIndex !== -1 ? originalIndex : 0;
                  return (
                    <tr key={brand.id}>
                      <td>{displayIndex + 1}.</td>
                      <td>
                        <div className="brands-table-img-holder">
                          {brand.brand_image ? (
                            <img
                              src={getBrandImageUrl(brand.brand_image)}
                              alt={brand.brand_name}
                              onError={(e) => {
                                e.target.src = "https://placehold.co/600x400?text=No+Image";
                              }}
                            />
                          ) : (
                            <span className="no-image-text">No Logo</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <strong>{brand.brand_name}</strong>
                      </td>
                      <td>
                        <div className="brands-actions-cell">
                          <button
                            type="button"
                            className="brand-action-view"
                            onClick={() => setViewItem(brand)}
                          >
                            View
                          </button>
                          <button
                            type="button"
                            className="brand-action-edit"
                            onClick={() => openEditModal(brand)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="brand-action-delete"
                            onClick={() =>
                              setPendingDelete(() => () => handleDelete(brand.id))
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", padding: "2rem" }}>
                    {searchQuery ? "No matching brands found." : "No brands available. Add some!"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="brands-modal-overlay" onClick={() => {
          setShowForm(false);
          resetForm();
        }}>
          <div className="brand-upload-section" onClick={(e) => e.stopPropagation()}>
            <button
              className="brand-close-modal-btn"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
            >
              &times;
            </button>
            <div className="brands-header">
              <h2 className="brands-title">{editId ? "Edit Brand" : "Brands"}</h2>
              <p className="brands-subtitle">
                {editId ? "Update brand details" : "Upload brands images"}
              </p>
            </div>
      <div className="brand-upload-card">
        <div className="brand-form-group">
          <label className="brand-label">
            Brand Name
          </label>
          <input
            type="text"
            className="brand-input"
            placeholder="Enter brand name"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
          />
        </div>
        <div className="brand-form-group">
          <label className="brand-label">
            Upload Brand Logo
          </label>
          <input
            type="file"
            accept="image/*"
            className="brand-input file-input"
            onChange={handleImageChange}
          />
          <small className="upload-note">
            Allowed Size: Max 3MB
          </small>
        </div>

        {error && (
          <div className="upload-error">
            {error}
          </div>
        )}
        {preview && (
          <div className="preview-section">
            <label className="brand-label">
              Logo Preview
            </label>
            <div className="preview-wrapper">
              <img
                src={preview}
                alt="Preview"
                className="brand-preview-image"
              />
            </div>
          </div>
        )}
        <div className="button-wrapper">
          <button
            className="save-brand-btn"
            onClick={handleSubmit}
          >
            {editId ? "Update Brand" : "Save Brand"}
          </button>
        </div>
      </div>
      </div>
      </div>
      )}
      {viewItem && (
        <div className="brands-modal-overlay" onClick={() => setViewItem(null)}>
          <div className="brand-upload-section" onClick={(e) => e.stopPropagation()}>
            <button
              className="brand-close-modal-btn"
              onClick={() => setViewItem(null)}
            >
              &times;
            </button>
            <div className="brands-header">
              <h2 className="brands-title">Brand Details</h2>
              <p className="brands-subtitle">Read-only view of the brand details</p>
            </div>
            <div className="brand-view-details">
              <div className="brand-view-field">
                <span className="brand-view-label">Brand Name:</span>
                <span className="brand-view-value">{viewItem.brand_name || "N/A"}</span>
              </div>
              <div className="brand-view-field">
                <span className="brand-view-label">Brand Logo:</span>
                <div className="brand-view-logo-preview">
                  {viewItem.brand_image ? (
                    <img src={getBrandImageUrl(viewItem.brand_image)} alt={viewItem.brand_name} />
                  ) : (
                    <span className="no-image-text">No Logo</span>
                  )}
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

export default Brands;
