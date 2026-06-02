import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Trash2, Inbox, Eye, X } from 'lucide-react';
import './Contactmanagement.css';

const Contactmanagement = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/contact`);
      if (response.data.success) {
        setMessages(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load contact messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        const response = await axios.delete(`${API_URL}/api/contact/${id}`);
        if (response.data.success) {
          toast.success('Message deleted successfully');
          setMessages(messages.filter((msg) => msg.id !== id));
        } else {
          toast.error(response.data.message || 'Failed to delete message');
        }
      } catch (error) {
        console.error('Error deleting message:', error);
        toast.error('Error deleting message');
      }
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = messages.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(messages.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  return (
    <div className="contact-management-container">
      <div className="contact-management-header">
        <h1>Contact Form Enquiries</h1>
        <div className="total-badge">
          Total Enquiries: {messages.length}
        </div>
      </div>

      <div className="contact-management-card">
        {loading ? (
          <div className="empty-state">
            <p>Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="empty-state">
            <Inbox size={48} color="#94a3b8" />
            <p>No contact messages found.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="contact-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Full Name</th>
                  <th>Designation</th>
                  <th>Email Address</th>
                  <th>Company Name</th>
                  <th>Mobile Number</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((msg, index) => (
                  <tr key={msg.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{indexOfFirstItem + index + 1}.</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{msg.full_name}</div>
                    </td>
                    <td>{msg.designation}</td>
                    <td>
                      <a href={`mailto:${msg.email}`} style={{ color: '#3b82f6', textDecoration: 'none' }}>
                        {msg.email}
                      </a>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{msg.company_name}</div>
                    </td>
                    <td>
                      {msg.country_code} {msg.mobile}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="view-btn" onClick={() => setSelectedMessage(msg)}>
                          <Eye size={16} /> View
                        </button>
                        <button className="delete-btn" onClick={() => handleDelete(msg.id)}>
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        {/* Pagination UI */}
        {!loading && messages.length > 0 && totalPages > 1 && (
          <div className="pagination-container">
            <button 
              className="pagination-btn" 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Prev
            </button>
            
            <div className="pagination-numbers">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                <button
                  key={number}
                  className={`pagination-number ${currentPage === number ? 'active' : ''}`}
                  onClick={() => handlePageChange(number)}
                >
                  {number}
                </button>
              ))}
            </div>

            <button 
              className="pagination-btn" 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {selectedMessage && (
        <div className="contact-modal-overlay" onClick={() => setSelectedMessage(null)}>
          <div className="contact-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="contact-modal-header">
              <h2>Contact Enquiry Details</h2>
              <button className="modal-close-btn" onClick={() => setSelectedMessage(null)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="contact-modal-body">
              <div className="modal-detail-group">
                <div className="modal-field">
                  <span className="modal-field-label">Full Name</span>
                  <span className="modal-field-value">{selectedMessage.full_name}</span>
                </div>
                <div className="modal-field">
                  <span className="modal-field-label">Email Address</span>
                  <span className="modal-field-value">
                    <a href={`mailto:${selectedMessage.email}`} style={{ color: '#3b82f6', textDecoration: 'none' }}>
                      {selectedMessage.email}
                    </a>
                  </span>
                </div>
              </div>

              <div className="modal-detail-group">
                <div className="modal-field">
                  <span className="modal-field-label">Mobile Number</span>
                  <span className="modal-field-value">{selectedMessage.country_code} {selectedMessage.mobile}</span>
                </div>
                <div className="modal-field">
                  <span className="modal-field-label">Company Name</span>
                  <span className="modal-field-value">{selectedMessage.company_name}</span>
                </div>
              </div>

              <div className="modal-detail-group">
                <div className="modal-field">
                  <span className="modal-field-label">Designation</span>
                  <span className="modal-field-value">{selectedMessage.designation}</span>
                </div>
                <div className="modal-field">
                  <span className="modal-field-label">Date Submitted</span>
                  <span className="modal-field-value">{formatDate(selectedMessage.created_at)}</span>
                </div>
              </div>

              <div className="modal-field" style={{ marginTop: '8px' }}>
                <span className="modal-field-label">Subject</span>
                <span className="modal-field-value" style={{ fontWeight: 600 }}>{selectedMessage.subject}</span>
              </div>

              <div className="modal-field">
                <span className="modal-field-label">Message</span>
                <div className="modal-message-box">
                  <div className="modal-message-content">{selectedMessage.message}</div>
                </div>
              </div>
              
              <div className="modal-field" style={{ marginTop: '8px' }}>
                <span className="modal-field-label">Mail Delivery Status</span>
                <div>
                  <span className={`status-badge status-${selectedMessage.mail_status}`}>
                    {selectedMessage.mail_status}
                  </span>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Contactmanagement;
