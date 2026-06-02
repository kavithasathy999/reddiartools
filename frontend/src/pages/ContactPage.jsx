import React, { useState, useEffect, useRef } from 'react';
import {
  Phone,
  Mail,
  User,
  Briefcase,
  FileText,
  MessageSquare,
  Send,
  CheckCircle,
  AlertCircle,
  Building,
  Building2,
  MapPin,
  ChevronDown
} from 'lucide-react';
import './ContactPage.css';
import TopArrow from '../components/TopArrow';
import WhatsApp from '../components/Whatsapp';
import SEO from '../components/SEO';

const locations = [
  {
    id: 'india',
    country: 'India',
    flagUrl: 'https://flagcdn.com/w80/in.png',
    city: 'Chennai (HQ)',
    address: 'No.220, MTH Road, Mannurpet, Ambattur estate, Near Bharat Petrol Bunk, Chennai - 600050',
    phone: '+91 9940384664, 044 46606205',
    email: 'contact@reddiartools.com'
  },
  {
    id: 'malaysia',
    country: 'Malaysia',
    flagUrl: 'https://flagcdn.com/w80/my.png',
    city: 'Kuala Lumpur',
    address: 'Suite 15.02, Level 15, Menara IMC, 8 Jalan Sultan Ismail, 50250 Kuala Lumpur, Malaysia',
    phone: '+60 3-2035 6888',
    email: 'malaysia.sales@reddiartools.com'
  },
  {
    id: 'srilanka',
    country: 'Sri Lanka',
    flagUrl: 'https://flagcdn.com/w80/lk.png',
    city: 'Colombo',
    address: 'Level 26, East Tower, World Trade Center, Echelon Square, Colombo 00100, Sri Lanka',
    phone: '+94 11 235 6000',
    email: 'sl.support@reddiartools.com'
  },
  {
    id: 'singapore',
    country: 'Singapore',
    flagUrl: 'https://flagcdn.com/w80/sg.png',
    city: 'Singapore Central',
    address: '10 Collyer Quay, #10-01 Ocean Financial Centre, Singapore 049315',
    phone: '+65 6808 6000',
    email: 'sg.office@reddiartools.com'
  }
];

const countryCodes = [
  { code: "+91", label: "India", flagUrl: "https://flagcdn.com/w40/in.png", placeholder: "9876543210", maxLength: 10, regex: /^[6-9]\d{9}$/ },
  { code: "+94", label: "Sri Lanka", flagUrl: "https://flagcdn.com/w40/lk.png", placeholder: "771234567", maxLength: 9, regex: /^[1-9]\d{8}$/ },
  { code: "+65", label: "Singapore", flagUrl: "https://flagcdn.com/w40/sg.png", placeholder: "81234567", maxLength: 8, regex: /^[689]\d{7}$/ },
  { code: "+60", label: "Malaysia", flagUrl: "https://flagcdn.com/w40/my.png", placeholder: "123456789", maxLength: 10, regex: /^1\d{8,9}$/ },
];

function ContactPage() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") || "http://localhost:5000";
  const adminMail = import.meta.env.VITE_ADMIN_MAIL || "aryastm195@gmail.com";
  const [formData, setFormData] = useState({
    fullName: '',
    designation: '',
    email: '',
    mobile: '',
    companyName: '',
    subject: '',
    message: '',
    countryCode: "+91"
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isCountryMenuOpen, setIsCountryMenuOpen] = useState(false);

  const formRef = useRef(null);
  const countrySelectRef = useRef(null);
  const selectedCountry = countryCodes.find((item) => item.code === formData.countryCode) || countryCodes[0];

  const validateForm = () => {
    let tempErrors = {};
    if (!formData.fullName.trim()) tempErrors.fullName = 'Full Name is required';
    if (!formData.designation.trim()) tempErrors.designation = 'Designation is required';
    if (!formData.email.trim()) tempErrors.email = 'Email Address is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) tempErrors.email = 'Please enter a valid email';
    if (!formData.countryCode.trim()) tempErrors.countryCode = 'Country code is required';
    if (!formData.mobile.trim()) tempErrors.mobile = 'Mobile number is required';
    else if (!selectedCountry.regex.test(formData.mobile)) {
      tempErrors.mobile = `Enter a valid ${selectedCountry.label} mobile number`;
    }
    if (!formData.companyName.trim()) tempErrors.companyName = 'Company Name is required';
    if (!formData.subject.trim()) tempErrors.subject = 'Subject is required';
    if (!formData.message.trim()) tempErrors.message = 'Message cannot be empty';
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (formRef.current && !formRef.current.contains(event.target)) {
        setErrors({});
      }
      if (countrySelectRef.current && !countrySelectRef.current.contains(event.target)) {
        setIsCountryMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
    if (submitError) setSubmitError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    setSubmitError("");
    try {
      const payload = {
        fullName: formData.fullName,
        designation: formData.designation,
        email: formData.email,
        mobile: formData.mobile, 
        countryCode: formData.countryCode,
        companyName: formData.companyName,
        subject: formData.subject,
        message: formData.message
      };
      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setSubmitError(result.message || "Failed to send message.");
        return;
      }
      setShowSuccessModal(true);
      setFormData({
        fullName: "",
        designation: "",
        email: "",
        mobile: "",
        companyName: "",
        subject: "",
        message: "",
        countryCode: "+91",
      });
    } catch (error) {
      console.error(error);
      setSubmitError("Server error. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact-page-container">
      <SEO
        pageKey="contact"
        fallback={{
          meta_title: "Contact Reddiar Tools | CNC Tools Supplier Chennai",
          meta_description: "Contact Reddiar Tools for engineering cutting tools, CNC tooling, measuring instruments, and workholding product enquiries."
        }}
      />
      <section className="about-top-banner">
        <div className="pp-hero__bg">
          <span className="pp-hero__circle pp-hero__circle--1" />
          <span className="pp-hero__circle pp-hero__circle--2" />
          <span className="pp-hero__circle pp-hero__circle--3" />
          <span className="pp-hero__circle pp-hero__circle--4" />
        </div>
        <div className="container about-hero-content">
          <div className="about-title-wrapper">
            <p className="pp-hero__eyebrow">Feel Free to contact us</p>
            <h1 className="about-title">Contact Us</h1>
            <nav className="pp-hero__breadcrumb">
              <a href="/" className="pp-hero__bc-link">Home</a>
              <span className="pp-hero__bc-sep">/</span>
              <span className="pp-hero__bc-current">Contact Us</span>
            </nav>
          </div>
        </div>
        <div className="pp-hero__wave">
          <svg viewBox="0 0 1440 90" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d="M0,45 C240,90 480,0 720,45 C960,90 1200,0 1440,45 L1440,90 L0,90 Z" fill="#ffffff" />
          </svg>
        </div>
      </section>

      <div className="contact-max-width">
        <div className="split-hero-layout">
          <div className="card-container">
            <div className="card-wrapper">
              <div className="header-section">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', opacity: 0.9, marginBottom: '1rem' }}>
                  <Building2 size={20} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Branch Headquarters</span>
                </div>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', lineHeight: 1.2 }}>Reddiar Tools Private Limited</h1>
              </div>

              <div className="content-section">
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', alignItems: 'flex-start' }}>
                  <div className="icon-box"><MapPin className="text-red-600" size={20} /></div>
                  <div style={{ paddingTop: '2px' }}>
                    <p className="label-text">Address</p>
                    <p style={{ color: '#374151', fontWeight: 500, lineHeight: 1.6, margin: 0 }}>
                      No.220, MTH Road, Mannurpet,<br />
                      Ambattur estate, Near Bharat Petrol Bunk,<br />
                      Chennai - 600050
                    </p>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div className="icon-box"><User className="text-red-600" size={20} /></div>
                    <div>
                      <p className="label-text">Business Head</p>
                      <a href="tel:+919940384664" className="info-link">+91 9940384664</a>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div className="icon-box"><Phone className="text-red-600" size={20} /></div>
                    <div>
                      <p className="label-text">Office Line</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <a href="tel:+919940384464" className="info-link">+91 9940384464</a>
                        <a href="tel:+04446606205" className="info-link">044 46606205</a>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div className="icon-box"><Mail className="text-red-600" size={20} /></div>
                    <div>
                      <p className="label-text">Email</p>
                      <a href="mailto:contact@reddiartools.com" className="info-link" style={{ color: '#dc2626' }}>
                        contact@reddiartools.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-form-card">
            <div className="form-head">
              <h2>Contact Form</h2>
              <p>Fill in the details below to reach our coordinating team instantly</p>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="clean-interactive-form">
              <div className="form-row-twin">
                <div className="input-box">
                  <label>Full Name *</label>
                  <div className="input-field-wrapper">
                    <User className="field-icon" />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^A-Za-z ]/g, "");
                        setFormData({ ...formData, fullName: value });
                      }}
                      placeholder="Anand Kumar"
                    />
                  </div>
                  {errors.fullName && (<span className="err-txt">{errors.fullName}</span>)}
                </div>

                <div className="input-box">
                  <label>Designation *</label>
                  <div className="input-field-wrapper">
                    <Briefcase className="field-icon" />
                    <input
                      type="text"
                      name="designation"
                      value={formData.designation}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^A-Za-z ]/g, "");
                        setFormData({ ...formData, designation: value });
                      }}
                      placeholder="Procurement Manager"
                    />
                  </div>
                  {errors.designation && (<span className="err-txt">{errors.designation}</span>)}
                </div>
              </div>

              <div className="form-row-twin">
                <div className="input-box">
                  <label>Email Address *</label>
                  <div className="input-field-wrapper">
                    <Mail className="field-icon" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^A-Za-z0-9@._-]/g, "");
                        setFormData({ ...formData, email: value });
                      }}
                      placeholder="name@company.com"
                    />
                  </div>
                  {errors.email && (<span className="err-txt">{errors.email}</span>)}
                </div>

                <div className="input-box">
                  <label>Mobile Number *</label>
                  <div className="input-field-wrapper phone-input-wrapper">
                    <div className="country-code-select" ref={countrySelectRef}>
                      <button
                        type="button"
                        className="country-code-trigger"
                        aria-label={`Selected country code ${selectedCountry.code}`}
                        onClick={() => setIsCountryMenuOpen((open) => !open)}
                      >
                        <img src={selectedCountry.flagUrl} alt="" className="country-flag-img" />
                        <span>{selectedCountry.code}</span>
                        <ChevronDown className="country-code-chevron" />
                      </button>
                      {isCountryMenuOpen && (
                        <div className="country-code-menu">
                          {countryCodes.map((item) => (
                            <button
                              type="button"
                              key={item.code}
                              className="country-code-option"
                              onClick={() => {
                                setFormData({ ...formData, countryCode: item.code, mobile: '' });
                                setErrors((prev) => ({ ...prev, countryCode: '', mobile: '' }));
                                setIsCountryMenuOpen(false);
                              }}
                            >
                              <img src={item.flagUrl} alt="" className="country-flag-img" />
                              <span>{item.code}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <input
                      type="tel"
                      name="mobile"
                      value={formData.mobile}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9]/g, "");
                        setFormData({ ...formData, mobile: value });
                        setErrors((prev) => ({ ...prev, mobile: '' }));
                      }}
                      maxLength={selectedCountry.maxLength}
                      placeholder={selectedCountry.placeholder}
                    />
                  </div>
                  {errors.mobile && <span className="err-txt">{errors.mobile}</span>}
                </div>
              </div>

              <div className="form-row-twin">
                <div className="input-box">
                  <label>Company Name *</label>
                  <div className="input-field-wrapper">
                    <Building className="field-icon" />
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^A-Za-z ]/g, "");
                        setFormData({ ...formData, companyName: value });
                      }}
                      placeholder="Enterprises Ltd"
                    />
                  </div>
                  {errors.companyName && (<span className="err-txt">{errors.companyName}</span>)}
                </div>

                <div className="input-box">
                  <label>Subject *</label>
                  <div className="input-field-wrapper">
                    <FileText className="field-icon" />
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^A-Za-z ]/g, "");
                        setFormData({ ...formData, subject: value });
                      }}
                      placeholder="Quotation Request"
                    />
                  </div>
                  {errors.subject && (<span className="err-txt">{errors.subject}</span>)}
                </div>
              </div>

              <div className="input-box">
                <label>Type Your Message Here *</label>
                <div className="input-field-wrapper align-start">
                  <MessageSquare className="field-icon textarea-icon" />
                  <textarea name="message" rows="4" value={formData.message} onChange={handleChange} placeholder="Enter specific tool designs, tolerances, or volume requirements..."></textarea>
                </div>
                {errors.message && <span className="err-txt"><AlertCircle /> {errors.message}</span>}
              </div>

              <button type="submit" disabled={isSubmitting} className="action-submit-btn">
                {isSubmitting ? "Sending..." : <><Send size={16} /> Send Message</>}
              </button>
              {submitError && <span className="err-txt submit-error">{submitError}</span>}
            </form>
          </div>

        </div>

        <div className="locations-grid-section">
          <h3 className="section-grid-title">Branches</h3>
          <div className="grid-col-3">
            {locations.map((loc) => (
              <div key={loc.id} className="sleek-location-card">
                <div className="card-header">
                  <span className="card-flag">
                    <img src={loc.flagUrl} alt={`${loc.country} flag`} className="branch-flag-img" />
                  </span>
                  <span className="card-hub-tag">{loc.city.includes('HQ') ? 'HQ Base' : 'Offshore'}</span>
                </div>
                <h4 className="card-title">{loc.country} Division</h4>
                <p className="card-subtitle">{loc.city}</p>
                <p className="card-address">{loc.address}</p>
                <div className="card-footer-info">
                  <div className="footer-line"><Phone size={14} /> <span>{loc.phone}</span></div>
                  <div className="footer-line"><Mail size={14} /> <span className="truncate">{loc.email}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="map-embed-section">
          <div className="map-header">
            <MapPin size={18} className="map-pin-icon" />
            <h3>Headquarters Location Map</h3>
          </div>

          <div className="map-frame-wrapper">

            <iframe
              title="Reddiar Tools HQ Location"
              src="https://maps.google.com/maps?q=13.070845,80.162736&z=17&output=embed"
              width="100%"
              height="450"
              style={{ border: 0, borderRadius: "18px" }}
              allowFullScreen=""
              loading="lazy"
            ></iframe>

            <div className="map-actions">
              <a
                href="https://www.google.com/maps/place/Reddiar+Tools+Pvt+Ltd/@13.070845,80.162736,17z"
                target="_blank"
                rel="noopener noreferrer"
                className="map-btn"
              >
                Open in Google Maps
              </a>
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=13.070845,80.162736"
                target="_blank"
                rel="noopener noreferrer"
                className="map-btn direction-btn"
              >
                Get Directions
              </a>
            </div>
          </div>
        </div>
      </div>

      {showSuccessModal && (
        <div className="clean-modal-backdrop">
          <div className="clean-modal-box">
            <CheckCircle className="modal-icon-success" />
            <h3>Message Sent!</h3>
            <p>Your details were sent to the reddiar team. Our technical team member will connect with you shortly.</p>
            <button onClick={() => setShowSuccessModal(false)}>OK</button>
          </div>
        </div>
      )}
      <WhatsApp />
      <TopArrow />
    </div>
  );
}

export default ContactPage;
