import { useState, useEffect, useMemo } from "react";
import { ToastContainer, toast } from "react-toastify";
import { Search } from "lucide-react";
import DeleteConfirmModal from "../components/DeleteConfirmModal";
import "./Banner.css";

const LOCAL_STORAGE_KEY = "admin_banner_slides";

const INITIAL_FALLBACK = [
  {
    id: 1,
    badge: "CNC INSERTS & CUTTING TOOLS",
    heading: "PRECISION",
    headingAccent: "CUTTING TOOLS",
    desc: "High-performance carbide inserts, CBN & PCD grades, end mills, drills and boring bars engineered for every CNC turning, milling and grooving application.",
    image: "/assets/hero2.jpg",
    uploadType: "file"
  },
  {
    id: 2,
    badge: "WORKHOLDING SOLUTIONS",
    heading: "SECURE EVERY",
    headingAccent: "WORKHOLDING",
    desc: "Precision vices, CNC power chucks, clamping kits and magnetic beds — rigid, repeatable workholding for every machine setup and production run.",
    image: "/assets/hero6.jpg",
    uploadType: "file"
  },
  {
    id: 3,
    badge: "HIGH SPEED",
    heading: "HIGH SPEED",
    headingAccent: "HSS TOOLS",
    desc: "Complete range of HSS drills, end mills, taps, dies, reamers, slitting saws, gear cutters and annular core cutters — built for every workshop demand.",
    image: "/assets/hero1.jpg",
    uploadType: "file"
  }
];

const MAX_BANNER_IMAGE_SIZE = 3 * 1024 * 1024;
const BANNER_WORD_LIMITS = {
  badge: 6,
  heading: 4,
  desc: 50
};

const getWordCount = (value = "") =>
  value.trim() ? value.trim().split(/\s+/).length : 0;

const getWordLimitError = (label, value, limit) =>
  getWordCount(value) > limit ? `${label} must be ${limit} words or below.` : "";

export default function BannerAdmin() {
  const [slides, setSlides] = useState(() => {
    const localData = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!localData) return INITIAL_FALLBACK;
    return JSON.parse(localData).map((slide) => ({ ...slide, uploadType: "file" }));
  });

  const [activeTab, setActiveTab] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [errors, setErrors] = useState({});
  const [pendingDelete, setPendingDelete] = useState(null);
  const [draftSlides, setDraftSlides] = useState(slides);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSlides = useMemo(() => {
    if (!searchQuery) return slides;
    const lower = searchQuery.toLowerCase();
    return slides.filter((slide) =>
      (slide.badge || "").toLowerCase().includes(lower) ||
      (slide.heading || "").toLowerCase().includes(lower) ||
      (slide.headingAccent || "").toLowerCase().includes(lower) ||
      (slide.desc || "").toLowerCase().includes(lower)
    );
  }, [slides, searchQuery]);

  useEffect(() => {
    const fetchCurrentBannerData = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/banner/hero-content`
        );
        if (!response.ok) {
          toast.error("Failed to fetch banner data");
          return;
        }
        const data = await response.json();
        const structuredData = (data || []).map((slide, index) => ({
          ...slide,
          id: index + 1,
          uploadType: "file",
          isSaved: true, 
        }));
        const fixedSlides =
          structuredData.length > 0
            ? structuredData
            : [
              {
                id: Date.now(),
                badge: "",
                heading: "",
                headingAccent: "",
                desc: "",
                image: "",
                uploadType: "file",
                isSaved: false,
              },
            ];
        setSlides(fixedSlides);
        setDraftSlides(fixedSlides); 
      } catch (error) {
        console.log(error);
        toast.warning("Using local storage fallback");
      }
    };
    fetchCurrentBannerData();
  }, []);

  const handleInputChange = (field, value) => {
    setDraftSlides((prev) => {
      const updated = prev.map((slide, index) =>
        index === activeTab ? { ...slide, [field]: value } : slide
      );
      return updated;
    });
  };

  const openForm = () => {
    setDraftSlides(slides);
    setActiveTab((prev) => Math.min(prev, Math.max(slides.length - 1, 0)));
    setErrors({});
    setShowForm(true);
  };

  const closeForm = () => {
    setDraftSlides(slides);
    setErrors({});
    setShowForm(false);
  };

  const handleAddSlide = () => {
    const newSlide = {
      id: Date.now(),
      badge: "",
      heading: "",
      headingAccent: "",
      desc: "",
      image: "",
      uploadType: "file",
      isSaved: false
    };
    const updated = [...draftSlides, newSlide];
    setDraftSlides(updated);
    setActiveTab(updated.length - 1);
  };

  const handleRemoveSlide = async (slideIndex = activeTab) => {
    const slideToRemove = draftSlides[slideIndex];

    if (draftSlides.length <= 1) {
      toast.error("You must have at least one slide.");
      return;
    }

    const updatedSlides = draftSlides.filter((_, idx) => idx !== slideIndex);
    setDraftSlides(updatedSlides);
    setActiveTab((prev) => {
      if (prev === slideIndex) return 0;
      if (prev > slideIndex) return prev - 1;
      return prev;
    });

    if (!slideToRemove?.isSaved) {
      toast.success("Draft slide removed");
      return;
    }

    setSlides(updatedSlides);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedSlides));
    const wasSynced = await syncWithBackend(updatedSlides);
    if (wasSynced) {
      toast.success("Slide deleted successfully");
    } else {
      toast.warning("Slide deleted locally");
    }
  };

  const validateSlide = (slide) => {
    let newErrors = {};
    if (!slide?.badge?.trim()) newErrors.badge = "Brand name is required.";
    else {
      const badgeLimitError = getWordLimitError("Brand name", slide.badge, BANNER_WORD_LIMITS.badge);
      if (badgeLimitError) newErrors.badge = badgeLimitError;
    }
    if (!slide?.heading?.trim()) newErrors.heading = "Heading is required.";
    else {
      const headingLimitError = getWordLimitError("Heading", slide.heading, BANNER_WORD_LIMITS.heading);
      if (headingLimitError) newErrors.heading = headingLimitError;
    }
    if (!slide?.headingAccent?.trim()) newErrors.headingAccent = "Heading accent is required.";
    if (!slide?.desc?.trim()) newErrors.desc = "Description is required.";
    else {
      const descLimitError = getWordLimitError("Description", slide.desc, BANNER_WORD_LIMITS.desc);
      if (descLimitError) newErrors.desc = descLimitError;
    }
    if (!slide?.image) {
      newErrors.image = "Please upload an image file.";
    }
    return newErrors;
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, image: "Only image files allowed" }));
      toast.error("Only image files are allowed");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_BANNER_IMAGE_SIZE) {
      setErrors((prev) => ({ ...prev, image: "Max 3MB image allowed" }));
      toast.error("Image size must be 3MB or below");
      e.target.value = "";
      return;
    }
    const formData = new FormData();
    formData.append("image", file);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/banner/upload`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        handleInputChange("image", data.imageUrl);
        handleInputChange("uploadType", "file");
        toast.success("Image uploaded successfully 🎉");
      } else {
        toast.error("Image upload failed");
      }
    } catch (err) {
      setErrors((prev) => ({ ...prev, image: "Server error during upload" }));
    }
  };

  const syncWithBackend = async (updatedSlides) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/banner/hero-content`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSlides),
      });
      return response.ok;
    } catch (error) {
      console.error("Backend synchronization error:", error);
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    for (let i = 0; i < draftSlides.length; i++) {
      const err = validateSlide(draftSlides[i]);
      if (Object.keys(err).length > 0) {
        setActiveTab(i);
        setErrors(err);
        toast.warning(`Fix Slide ${i + 1}`);
        setIsSubmitting(false);
        return;
      }
    }
    const updatedSlides = draftSlides.map(s => ({
      ...s,
      isSaved: true
    }));
    const wasSynced = await syncWithBackend(updatedSlides);
    if (wasSynced) {
      setSlides(updatedSlides);
      setDraftSlides(updatedSlides);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedSlides));
      setShowForm(false);
      toast.success("Banner updated successfully");
    } else {
      toast.error("Banner save failed");
    }
    setIsSubmitting(false);
  };

  const handleEditTrigger = (index) => {
    setDraftSlides(slides);
    setActiveTab(index);
    setErrors({});
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const slide = draftSlides[activeTab] || { badge: "", heading: "", headingAccent: "", desc: "", image: "", uploadType: "file" };
  const previewImage = slide.image || slide.image_path;

  const getImageUrl = (img) => {
    if (!img) return "https://placehold.co/600x400?text=No+Image";
    if (img.startsWith("http")) return img;
    const cleanPath = img.startsWith("/") ? img : `/${img}`;
    return `${import.meta.env.VITE_API_BASE_URL}${cleanPath}`;
  };

  return (
    <div className="admin-banner--page">
      <ToastContainer position="top-right" autoClose={1500} />
      <div className="admin-banner--title-row">
        <h2>Banner Management</h2>
        <button
          type="button"
          className="admin-banner--add-btn"
          onClick={() => (showForm ? closeForm() : openForm())}
        >
          {showForm ? "Close Form" : "+ Add Banners"}
        </button>
      </div>

      <div className="admin-search-container">
        <Search className="admin-search-icon" />
        <input
          type="text"
          className="admin-search-input"
          placeholder="Search banner..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="admin-banner--display-section">
        <h3>Current Active Live Banners Workspace</h3>
        <div className="admin-banner--table-container">
          <table className="admin-banner--table">
            <thead>
              <tr>
                <th>S.No.</th>
                <th>Image</th>
                <th>Brand Name</th>
                <th>Heading</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSlides.map((item) => {
                const originalIndex = slides.findIndex((s) => s.id === item.id);
                const displayIndex = originalIndex !== -1 ? originalIndex : 0;
                return (
                  <tr key={item.id}>
                    <td><strong>{displayIndex + 1}.</strong></td>
                    <td>
                      <div className="admin-banner--table-img-holder">
                        {item.image ? (
                          <img
                            src={getImageUrl(item.image || item.image_path)}
                            alt={item.badge || item.title}
                            onError={(e) => {
                              e.target.src = "https://placehold.co/600x400?text=No+Image";
                            }}
                          />
                        ) : (
                          <span className="no-image-text">No Image</span>
                        )}
                      </div>
                    </td>
                    <td>{item.badge || "Untitled Slide Asset"}</td>
                    <td>
                      <strong>{item.heading}</strong> <span className="accent-color">{item.headingAccent}</span>
                    </td>
                    <td className="desc-cell">
                      <p className="display-desc">{item.desc || "No description loaded."}</p>
                    </td>
                    <td>
                      <div className="admin-banner--actions-cell">
                        <button type="button" className="action-btn view" onClick={() => setViewItem(item)}>
                          View
                        </button>
                        <button type="button" className="action-btn edit" onClick={() => handleEditTrigger(displayIndex)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="action-btn delete"
                          onClick={() =>
                            setPendingDelete(() => () => handleRemoveSlide(displayIndex))
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="admin-banner--modal-overlay" onClick={closeForm}>
          <div className="admin-banner--form-wrapper" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="admin-banner--close-modal-btn" onClick={closeForm}>&times;</button>
            <div className="admin-banner--header">
              <h2>Banners</h2>
              <p className="admin-banner--subtitle">Upload banner images</p>
            </div>
            <div className="admin-banner--tab" style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
              {draftSlides.map((s, idx) => (
                <div key={s.id || idx} className="tab-wrapper" style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <button
                    type="button"
                    className={`admin-banner--tab-btn ${activeTab === idx ? "active" : ""}`}
                    onClick={() => setActiveTab(idx)}
                  >
                    Slide {idx + 1}
                  </button>
                  {!s.isSaved && (
                    <button
                      type="button"
                      onClick={() => setPendingDelete(() => () => handleRemoveSlide(idx))}
                      style={{
                        background: "red",
                        color: "#fff",
                        border: "none",
                        borderRadius: "50%",
                        width: "22px",
                        height: "22px",
                        cursor: "pointer"
                      }}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="admin-banner--tab-btn add-tab"
                onClick={handleAddSlide}
                style={{ backgroundColor: '#2ecc71', color: '#fff', border: 'none' }}
              >
                + Add Slide
              </button>
            </div>

            <form onSubmit={handleSubmit} className="admin-banner--card">
              <div className="admin-banner--form-body">
                <div className="admin-banner--field">
                  <label className="admin-banner--label">Brand Name (Badge)</label>
                  <input
                    type="text"
                    value={slide.badge}
                    className={`admin-banner--input ${errors.badge ? "error-input" : ""}`}
                    onChange={(e) => handleInputChange("badge", e.target.value)}
                    placeholder="Enter brand name"
                  />
                  <span className="admin-banner--word-count">
                    {getWordCount(slide.badge)}/{BANNER_WORD_LIMITS.badge} words
                  </span>
                  {errors.badge && <span className="error-text">{errors.badge}</span>}
                </div>

                <div className="admin-banner--field">
                  <label className="admin-banner--label">Heading</label>
                  <input
                    type="text"
                    value={slide.heading}
                    className={`admin-banner--input ${errors.heading ? "error-input" : ""}`}
                    onChange={(e) => handleInputChange("heading", e.target.value)}
                    placeholder="Enter heading"
                  />
                  <span className="admin-banner--word-count">
                    {getWordCount(slide.heading)}/{BANNER_WORD_LIMITS.heading} words
                  </span>
                  {errors.heading && <span className="error-text">{errors.heading}</span>}
                </div>

                <div className="admin-banner--field">
                  <label className="admin-banner--label">Heading Accent</label>
                  <input
                    type="text"
                    value={slide.headingAccent}
                    className={`admin-banner--input ${errors.headingAccent ? "error-input" : ""}`}
                    onChange={(e) => handleInputChange("headingAccent", e.target.value)}
                    placeholder="Enter highlighted accent"
                  />
                  {errors.headingAccent && <span className="error-text">{errors.headingAccent}</span>}
                </div>

                <div className="admin-banner--field">
                  <label className="admin-banner--label">Description</label>
                  <textarea
                    value={slide.desc}
                    rows="4"
                    className={`admin-banner--input admin-banner--textarea ${errors.desc ? "error-input" : ""}`}
                    onChange={(e) => handleInputChange("desc", e.target.value)}
                    placeholder="Enter description..."
                  />
                  <span className="admin-banner--word-count">
                    {getWordCount(slide.desc)}/{BANNER_WORD_LIMITS.desc} words
                  </span>
                  {errors.desc && <span className="error-text">{errors.desc}</span>}
                </div>

                <div className="admin-banner--field">
                  <label className="admin-banner--label">Upload Image</label>
                  <div className="admin-banner--file-wrapper">
                    <input
                      type="file"
                      accept="image/*"
                      className={`admin-banner--file-input ${errors.image ? "error-input" : ""}`}
                      onChange={handleFileChange}
                    />
                    <span className="admin-banner--error-hint">Max 3MB image allowed</span>
                  </div>
                  {errors.image && <span className="error-text">{errors.image}</span>}
                  {previewImage && (
                    <>
                      <label className="admin-banner--label">Image Preview</label>
                      <div className="admin-banner--preview">
                        <img
                          src={getImageUrl(previewImage)}
                          alt={slide.badge || "Banner preview"}
                          onError={(e) => {
                            e.target.src = "https://placehold.co/900x420?text=No+Image";
                          }}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="admin-banner--footer">
                <button type="submit" className="admin-banner--submit-btn" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save Banners"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {viewItem && (
        <div className="admin-banner--modal-overlay" onClick={() => setViewItem(null)}>
          <div className="admin-banner--form-wrapper" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="admin-banner--close-modal-btn" onClick={() => setViewItem(null)}>&times;</button>
            <div className="admin-banner--header">
              <h2>Banner Slide Details</h2>
              <p className="admin-banner--subtitle">Read-only view of the slide content</p>
            </div>
            <div className="admin-view-details">
              <div className="admin-view-field">
                <span className="admin-view-label">Brand Name (Badge):</span>
                <span className="admin-view-value">{viewItem.badge || "N/A"}</span>
              </div>
              <div className="admin-view-field">
                <span className="admin-view-label">Heading:</span>
                <span className="admin-view-value">{viewItem.heading || "N/A"}</span>
              </div>
              <div className="admin-view-field">
                <span className="admin-view-label">Heading Accent:</span>
                <span className="admin-view-value accent-color">{viewItem.headingAccent || "N/A"}</span>
              </div>
              <div className="admin-view-field">
                <span className="admin-view-label">Description:</span>
                <p className="admin-view-value-text">{viewItem.desc || "N/A"}</p>
              </div>
              <div className="admin-view-field">
                <span className="admin-view-label">Slide Image:</span>
                <div className="admin-banner--preview admin-view-image-preview">
                  <img src={getImageUrl(viewItem.image || viewItem.image_path)} alt={viewItem.badge || "Slide image"} />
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
