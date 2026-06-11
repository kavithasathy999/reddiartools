import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import { Search } from "lucide-react";
import DeleteConfirmModal from "../DeleteConfirmModal";
import "./Testimonials.css";

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    designation: "",
    company: "",
    review: "",
    rating: 5,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [viewItem, setViewItem] = useState(null);

  const filteredTestimonials = useMemo(() => {
    if (!searchQuery) return testimonials;
    const lower = searchQuery.toLowerCase();
    return testimonials.filter((item) =>
      (item.name || "").toLowerCase().includes(lower) ||
      (item.designation || "").toLowerCase().includes(lower) ||
      (item.company || "").toLowerCase().includes(lower) ||
      (item.review || "").toLowerCase().includes(lower)
    );
  }, [testimonials, searchQuery]);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "");
  const API_URL = `${API_BASE_URL}/api/testimonials`;

  const fetchTestimonials = async () => {
    try {
      const res = await axios.get(API_URL);
      setTestimonials(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Error fetching testimonials:", error);
      setTestimonials([]);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const wordCount =
      formData.review
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    if (wordCount > 50) {
      toast.error(
        "Review must be less than or equal to 50 words"
      );
      return;
    }
    try {
      if (editId) {
        await axios.put(
          `${API_URL}/${editId}`,
          formData
        );
        toast.success(
          "Testimonial Updated Successfully"
        );
      } else {
        await axios.post(
          API_URL,
          formData
        );
        toast.success(
          "Testimonial Added Successfully"
        );
      }
      setFormData({
        name: "",
        designation: "",
        company: "",
        review: "",
        rating: 5,
      });
      setEditId(null);
      setShowForm(false);
      fetchTestimonials();
    } catch (error) {
      console.error(
        "Error saving testimonial:",
        error
      );
      toast.error(
        "Failed to Save Testimonial"
      );
    }
  };

  const handleEdit = (item) => {
    setFormData({
      name: item.name,
      designation: item.designation,
      company: item.company,
      review: item.review,
      rating: item.rating,
    });
    setEditId(item._id || item.id);
    setShowForm(true);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(
        `${API_URL}/${id}`
      );
      toast.success(
        "Testimonial Deleted Successfully"
      );
      fetchTestimonials();
    } catch (error) {
      console.error(
        "Error deleting testimonial:",
        error
      );
      toast.error(
        "Failed to Delete Testimonial"
      );
    }
  };

  return (
    <div className="testimonial-admin-wrapper container-fluid">
      <ToastContainer position="top-right" autoClose={1500} />
      <div className="col-lg-12">
        <div className="testimonial-admin-card">
          <div className="testimonial-title-row">
            <h2 className="testimonial-admin-title">
              Testimonials List
            </h2>
            <button 
              className="testimonial-add-btn" 
              onClick={() => {
                setEditId(null);
                setFormData({
                  name: "",
                  designation: "",
                  company: "",
                  review: "",
                  rating: "5",
                });
                setShowForm(true);
              }}
            >
              + Add Testimonials
            </button>
          </div>

          <div className="admin-search-container">
            <Search className="admin-search-icon" />
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search testimonials..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="table-responsive">
            <table className="table testimonial-table align-middle">
              <thead>
                <tr>
                  <th>S.No</th>  
                  <th>Name</th>
                  <th>Designation</th>
                  <th>Company</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTestimonials.length > 0 ? (
                  filteredTestimonials.map((item) => {
                    const originalIndex = testimonials.findIndex((t) => (t._id || t.id) === (item._id || item.id));
                    const displayIndex = originalIndex !== -1 ? originalIndex : 0;
                    return (
                      <tr key={item._id || item.id}>
                        <td>{displayIndex + 1}.</td>
                        <td>{item.name}</td>
                        <td>{item.designation}</td>
                        <td>{item.company}</td>
                        <td>{item.rating} ★</td>
                        <td>
                          <div className="d-flex justify-content-center gap-2">
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => setViewItem(item)}
                            >
                              View
                            </button>
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handleEdit(item)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() =>
                                setPendingDelete(() => () =>
                                  handleDelete(item._id || item.id)
                                )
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
                    <td colSpan="6" className="text-center empty-table-message">
                      {searchQuery ? "No matching testimonials found." : "No testimonials found"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {showForm && (
        <div className="testimonial-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="testimonial-form-wrapper" onClick={(e) => e.stopPropagation()}>
            <button className="testimonial-close-modal-btn" onClick={() => setShowForm(false)}>&times;</button>
            <div className="row">
              <div className="col-lg-12 mb-4">
                <div className="testimonial-admin-card">
                  <h2 className="testimonial-admin-title">
                    {editId ? "Edit Testimonial" : "Add Testimonial"}
                  </h2>
                  <p className="testimonials-subtitle">
                    Upload customers feedback
                  </p>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Client Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Designation</label>
                <input
                  type="text"
                  className="form-control"
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Company Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">
                  Review
                </label>
                <textarea
                  className="form-control"
                  rows="5"
                  name="review"
                  value={formData.review}
                  onChange={handleChange}
                  required
                ></textarea>
                <small
                  className={
                    formData.review
                      .trim()
                      .split(/\s+/)
                      .filter(Boolean).length > 50
                      ? "word-count danger"
                      : "word-count"
                  }
                >
                  {
                    formData.review
                      .trim()
                      .split(/\s+/)
                      .filter(Boolean).length
                  } / 50 words
                </small>
              </div>
              <div className="mb-4">
                <label className="form-label">Star Rating</label>
                <select
                  className="form-select"
                  name="rating"
                  value={formData.rating}
                  onChange={handleChange}
                >
                  <option value="1">1 Star</option>
                  <option value="2">2 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="5">5 Stars</option>
                </select>
              </div>
              <button type="submit" className="btn testimonial-submit-btn">
                {editId ? "Update Testimonial" : "Add Testimonial"}
              </button>
            </form>
          </div>
        </div>
      </div>
          </div>
        </div>
      )}
      {viewItem && (
        <div className="testimonial-modal-overlay" onClick={() => setViewItem(null)}>
          <div className="testimonial-form-wrapper" onClick={(e) => e.stopPropagation()}>
            <button className="testimonial-close-modal-btn" onClick={() => setViewItem(null)}>&times;</button>
            <div className="testimonial-admin-card">
              <h2 className="testimonial-admin-title">Testimonial Details</h2>
              <p className="testimonials-subtitle">Read-only view of customer feedback</p>
              <div className="testimonial-view-details">
                <div className="testimonial-view-field">
                  <span className="testimonial-view-label">Client Name:</span>
                  <span className="testimonial-view-value">{viewItem.name || "N/A"}</span>
                </div>
                <div className="testimonial-view-field">
                  <span className="testimonial-view-label">Designation:</span>
                  <span className="testimonial-view-value">{viewItem.designation || "N/A"}</span>
                </div>
                <div className="testimonial-view-field">
                  <span className="testimonial-view-label">Company Name:</span>
                  <span className="testimonial-view-value">{viewItem.company || "N/A"}</span>
                </div>
                <div className="testimonial-view-field">
                  <span className="testimonial-view-label">Star Rating:</span>
                  <span className="testimonial-view-value rating-stars">
                    {"★".repeat(viewItem.rating || 5)}{"☆".repeat(5 - (viewItem.rating || 5))} ({viewItem.rating} Stars)
                  </span>
                </div>
                <div className="testimonial-view-field">
                  <span className="testimonial-view-label">Review:</span>
                  <p className="testimonial-view-value-text">"{viewItem.review || "N/A"}"</p>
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

export default Testimonials;
