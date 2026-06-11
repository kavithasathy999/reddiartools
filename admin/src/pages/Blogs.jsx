import { useState, useEffect, useMemo } from "react";
import { ToastContainer, toast } from "react-toastify";
import { Search } from "lucide-react";
import "react-toastify/dist/ReactToastify.css";
import DeleteConfirmModal from "../components/DeleteConfirmModal";
import "./Blogs.css";

const MAX_BLOG_IMAGE_SIZE = 3 * 1024 * 1024;
const BLOG_FIELD_WORD_LIMITS = {
  author: 5,
  title: 10,
  desc: 500
};
const BLOG_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];

const currentYear = new Date().getFullYear();
const BLOG_YEARS = Array.from(
  { length: 2100 - 1970 + 1 },
  (_, index) => String(2100 - index)
);

const countWords = (value) => value.trim().split(/\s+/).filter(Boolean).length;

const Blogs = () => {
  const seoFields = [
    "meta_title",
    "meta_description",
    "meta_keywords",
    "robots"
  ];

  const emptyForm = {
    day: "",
    month: "",
    year: String(currentYear),
    author: "",
    title: "",
    desc: "",
    image: "",
    meta_title: "",
    meta_description: "",
    meta_keywords: "",
    robots: "index,follow"
  };

  const [blogs, setBlogs] = useState([]);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [imageFile, setImageFile] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewItem, setViewItem] = useState(null);

  const filteredBlogs = useMemo(() => {
    if (!searchQuery) return blogs;
    const lower = searchQuery.toLowerCase();
    return blogs.filter((blog) =>
      (blog.title || "").toLowerCase().includes(lower) ||
      (blog.author || "").toLowerCase().includes(lower) ||
      (blog.description || "").toLowerCase().includes(lower)
    );
  }, [blogs, searchQuery]);

  useEffect(() => {
    fetchBlogs();
  }, []);

  async function fetchBlogs() {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/blogs`);
      const data = await res.json();
      setBlogs(data);
    } catch (err) {
      console.error("Error fetching blogs:", err);
    }
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setImageFile(null);
    setEditId(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Only image files are allowed");
      setImageFile(null);
      e.target.value = "";
      return;
    }

    if (file.size > MAX_BLOG_IMAGE_SIZE) {
      toast.error("Image size must be 3MB or below");
      setImageFile(null);
      e.target.value = "";
      return;
    }
    setImageFile(file);
  };

  const validateBlogForm = () => {
    const fieldLabels = {
      author: "Author",
      title: "Title",
      desc: "Description"
    };

    for (const [field, limit] of Object.entries(BLOG_FIELD_WORD_LIMITS)) {
      const wordCount = countWords(form[field] || "");
      if (wordCount > limit) {
        toast.error(`${fieldLabels[field]} maximum ${limit} words only`);
        return false;
      }
    }

    return true;
  };

  const selectedImageUrl = useMemo(
    () => (imageFile ? URL.createObjectURL(imageFile) : ""),
    [imageFile]
  );

  useEffect(() => {
    return () => {
      if (selectedImageUrl) {
        URL.revokeObjectURL(selectedImageUrl);
      }
    };
  }, [selectedImageUrl]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateBlogForm()) {
      return;
    }
    if (!editId && !imageFile) {
      toast.error("Please upload a blog image");
      return;
    }
    const formData = new FormData();
    formData.append("day", form.day);
    formData.append("month", form.month);
    formData.append("year", form.year);
    formData.append("author", form.author);
    formData.append("title", form.title);
    formData.append("description", form.desc);
    formData.append("link", "");
    seoFields.forEach((field) => formData.append(field, form[field] || ""));
    if (imageFile) {
      formData.append("image", imageFile);
    } else {
      formData.append("existingImage", form.image);
    }
    const url = editId
      ? `${import.meta.env.VITE_API_BASE_URL}/api/blogs/${editId}`
      : `${import.meta.env.VITE_API_BASE_URL}/api/blogs`;
    const method = editId ? "PUT" : "POST";
    try {
      const res = await fetch(url, {
        method,
        body: formData
      });
      const data = await res.json();
      if (!res.ok) {
        console.error(data);
        toast.error(data?.error || "Something went wrong");
        return;
      }
      toast.success(editId ? "Updated successfully" : "Added successfully");
      fetchBlogs();
      resetForm();
      setShowForm(false);
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  };

  const handleEdit = (blog) => {
    setEditId(blog.id);
    setShowForm(true);
    setForm({
      day: blog.day || "",
      month: blog.month || "",
      year: blog.year || String(currentYear),
      author: blog.author || "",
      title: blog.title || "",
      desc: blog.description || "",
      image: blog.image_path || blog.image || "",
      meta_title: blog.meta_title || "",
      meta_description: blog.meta_description || "",
      meta_keywords: blog.meta_keywords || "",
      robots: blog.robots || "index,follow"
    });
    setImageFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/blogs/${id}`, {
      method: "DELETE"
    });
    if (res.ok) {
      toast.success("Deleted successfully");
      fetchBlogs();
    } else {
      toast.error("Delete failed");
    }
  };

  const getImageUrl = (img) => {
    if (!img) return "https://placehold.co/600x400?text=No+Image";
    if (img.startsWith("http")) return img;
    const cleanPath = img.startsWith("/") ? img : `/${img}`;
    return `${import.meta.env.VITE_API_BASE_URL}${cleanPath}`;
  };
  


  return (
    <div className="blog-admin-wrapper">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      <div className="blog-title-row">
        <h1 className="blog-admin-title" style={{ margin: 0 }}>Blogs & Articles Management</h1>
        <button 
          className="blog-add-btn" 
          onClick={() => {
            setEditId(null);
            setForm(emptyForm);
            setImageFile(null);
            setShowForm(true);
          }}
        >
          + Add Blogs
        </button>
      </div>

      <div className="admin-search-container">
        <Search className="admin-search-icon" />
        <input
          type="text"
          className="admin-search-input"
          placeholder="Search blogs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="blog-display-section">
        <h2 className="section-divider-title">Published Articles ({blogs.length})</h2>
        <div className="blog-table-container">
          <table className="blog-table">
            <thead>
              <tr>
                <th>S.No.</th>
                <th>Image</th>
                <th>Title</th>
                <th>Author</th>
                <th>Date</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBlogs.length > 0 ? (
                filteredBlogs.map((b) => {
                  const originalIndex = blogs.findIndex((item) => item.id === b.id);
                  const displayIndex = originalIndex !== -1 ? originalIndex : 0;
                  return (
                    <tr key={b.id}>
                      <td><strong>{displayIndex + 1}.</strong></td>
                      <td>
                        <div className="blog-table-img-holder">
                          <img
                            src={getImageUrl(b.image || b.image_path)}
                            alt={b.title}
                            onError={(e) => {
                              e.target.src = "https://placehold.co/600x400?text=No+Image";
                            }}
                          />
                        </div>
                      </td>
                      <td><strong>{b.title}</strong></td>
                      <td>{b.author || "Admin"}</td>
                      <td>{b.day} {b.month} {b.year || currentYear}</td>
                      <td>
                        <p className="blog-desc-cell" title={b.description}>{b.description}</p>
                      </td>
                      <td>
                        <div className="blog-actions-cell">
                          <button onClick={() => setViewItem(b)} className="btn-action-view">View</button>
                          <button onClick={() => handleEdit(b)} className="btn-action-edit">Edit</button>
                          <button
                            onClick={() =>
                              setPendingDelete(() => () => handleDelete(b.id))
                            }
                            className="btn-action-delete"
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
                  <td colSpan="7" style={{ textAlign: "center", padding: "2rem" }}>
                    {searchQuery ? "No matching blogs found." : "No blogs available. Add some!"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="blog-modal-overlay" onClick={() => { setShowForm(false); resetForm(); }}>
          <div className="blog-form-wrapper" onClick={(e) => e.stopPropagation()}>
            <button className="blog-close-modal-btn" onClick={() => { setShowForm(false); resetForm(); }}>&times;</button>
            <div className="blog-admin-header">
              <h1 className="blog-admin-title">{editId ? "Edit Blog" : "Blogs Management"}</h1>
              <p className="blog-admin-subtitle">Create and manage premium articles</p>
            </div>

      <div className="blog-admin-layout">
        {/* Styled Card Form */}
        <div className="blog-card-form-container">
          <form onSubmit={handleSubmit} className="blog-premium-form">
            
            <div className="form-row-grid-3">
              <div className="form-group">
                <label className="premium-label">Day</label>
                <input name="day" value={form.day} onChange={handleChange} placeholder="e.g., 19" required />
              </div>
              <div className="form-group">
                <label className="premium-label">Month</label>
                <select name="month" value={form.month} onChange={handleChange} required>
                  <option value="">Select month</option>
                  {BLOG_MONTHS.map((month) => (
                    <option key={month} value={month}>{month}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="premium-label">Year</label>
                <select name="year" value={form.year} onChange={handleChange} required>
                  {BLOG_YEARS.map((year) => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="premium-label">Author Name</label>
              <input name="author" value={form.author} onChange={handleChange} placeholder="Enter author name" required />
              <span className="field-limit-hint">
                Maximum {BLOG_FIELD_WORD_LIMITS.author} words
              </span>
            </div>

            <div className="form-group">
              <label className="premium-label">Blog Title</label>
              <input name="title" value={form.title} onChange={handleChange} placeholder="Enter blog title" required />
              <span className="field-limit-hint">
                Maximum {BLOG_FIELD_WORD_LIMITS.title} words
              </span>
            </div>

            <div className="form-group">
              <label className="premium-label">Description</label>
              <textarea name="desc" value={form.desc} onChange={handleChange} placeholder="Write something spectacular..." required />
              <span className="field-limit-hint">
                Maximum {BLOG_FIELD_WORD_LIMITS.desc} words
              </span>
            </div>

            <div className="form-group">
              <label className="premium-label">Meta Title</label>
              <input name="meta_title" value={form.meta_title} onChange={handleChange} placeholder="SEO page title" />
            </div>

            <div className="form-group">
              <label className="premium-label">Meta Description</label>
              <textarea name="meta_description" value={form.meta_description} onChange={handleChange} placeholder="SEO search description" />
            </div>

            <div className="form-group">
              <label className="premium-label">Meta Keywords</label>
              <input name="meta_keywords" value={form.meta_keywords} onChange={handleChange} placeholder="keyword one, keyword two" />
            </div>

            <div className="form-group" style={{display: "none"}}>
              <label className="premium-label">Robots</label>
              <input name="robots" value={form.robots} onChange={handleChange} placeholder="index,follow" />
            </div>

            <div className="form-group">
              <label className="premium-label">Blog Feature Image</label>
              <div className="file-input-wrapper">
                <input type="file" id="blog-file" accept="image/*" onChange={handleFileChange} />
                <label htmlFor="blog-file" className="custom-file-label">
                  {imageFile ? imageFile.name : editId && form.image ? "Choose File (leave blank to keep current image)" : "Choose File"}
                </label>
                <span className="file-hint-text">Allowed Size: Max 3MB</span>
              </div>
            </div>

            {editId && form.image && !imageFile && (
              <div className="form-group">
                <label className="premium-label">Image Preview</label>
                <div className="blog-table-img-holder">
                  <img
                    src={getImageUrl(form.image)}
                    alt={form.title || "Blog preview"}
                    onError={(e) => {
                      e.target.src = "https://placehold.co/600x400?text=No+Image";
                    }}
                  />
                </div>
              </div>
            )}

            {imageFile && (
              <div className="form-group">
                <label className="premium-label">Selected Image</label>
                <div className="blog-table-img-holder">
                  <img
                    src={selectedImageUrl}
                    alt={imageFile.name || "Selected blog"}
                  />
                </div>
              </div>
            )}

            <button type="submit" className="btn-submit-premium">
              {editId ? "Update Blog" : "Save Blog"}
            </button>
          </form>
        </div>


        <div className="blog-admin-sidebar-info"></div>
      </div>
    </div>
  </div>
)}
      {viewItem && (
        <div className="blog-modal-overlay" onClick={() => setViewItem(null)}>
          <div className="blog-form-wrapper view-modal-wrapper" onClick={(e) => e.stopPropagation()}>
            <button className="blog-close-modal-btn" onClick={() => setViewItem(null)}>&times;</button>
            <div className="blog-admin-header">
              <h1 className="blog-admin-title">Blog Details</h1>
              <p className="blog-admin-subtitle">Read-only view of published article details</p>
            </div>
            <div className="blog-view-details">
              <div className="blog-view-field">
                <span className="blog-view-label">Publish Date:</span>
                <span className="blog-view-value">{viewItem.day} {viewItem.month} {viewItem.year || currentYear}</span>
              </div>
              <div className="blog-view-field">
                <span className="blog-view-label">Author Name:</span>
                <span className="blog-view-value">{viewItem.author || "Admin"}</span>
              </div>
              <div className="blog-view-field">
                <span className="blog-view-label">Blog Title:</span>
                <span className="blog-view-value">{viewItem.title || "N/A"}</span>
              </div>
              <div className="blog-view-field">
                <span className="blog-view-label">Description / Content:</span>
                <p className="blog-view-value-text">{viewItem.description || "N/A"}</p>
              </div>
              <div className="blog-view-field">
                <span className="blog-view-label">SEO Meta Title:</span>
                <span className="blog-view-value">{viewItem.meta_title || "N/A"}</span>
              </div>
              <div className="blog-view-field">
                <span className="blog-view-label">SEO Meta Description:</span>
                <p className="blog-view-value-text">{viewItem.meta_description || "N/A"}</p>
              </div>
              <div className="blog-view-field">
                <span className="blog-view-label">SEO Meta Keywords:</span>
                <span className="blog-view-value">{viewItem.meta_keywords || "N/A"}</span>
              </div>
              <div className="blog-view-field">
                <span className="blog-view-label">Feature Image:</span>
                <div className="blog-table-img-holder blog-view-image-preview">
                  <img src={getImageUrl(viewItem.image || viewItem.image_path)} alt={viewItem.title} />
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
};

export default Blogs;
