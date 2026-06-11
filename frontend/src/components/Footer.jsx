import React from "react";
import { Link } from "react-router-dom";
import logo from "../../src/assets/image1.png";
import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import "./Footer.css";

const Footer = () => {
  return (
    <section className="footer-banner">
      <div className="pp-hero__bg">
        <span className="pp-hero__circle pp-hero__circle--1" />
        <span className="pp-hero__circle pp-hero__circle--2" />
        <span className="pp-hero__circle pp-hero__circle--3" />
        <span className="pp-hero__circle pp-hero__circle--4" />
      </div>
      <footer className="footer">
        <div className="footer-columns">
          <div className="footer-col about-col">
            <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="brand-name" style={{ textDecoration: 'none', color: 'inherit' }}>
              <img src={logo} alt="Logo" className="brand-logo" />
            </Link>
            <p>
              Reddiar Tools is trusted one stop destination for all kinds of cutting tools, toolings and related products. Browse our wide range of products, explore , enquire directly. We bring the right tools to right hands.
            </p>
            <div className="social-icons">
              <a href="#" aria-label="Facebook"><FaFacebookF /></a>
              <a href="#" aria-label="X (formerly Twitter)"><FaXTwitter /></a>
              <a href="#" aria-label="Instagram"><FaInstagram /></a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Home</Link></li>
              <li><Link to="/about" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>About</Link></li>
              <li><Link to="/blog" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Blogs</Link></li>
              <li><Link to="/products" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Products</Link></li>
              <li><Link to="/contact" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Enquiry Now</Link></li>
            </ul>
          </div>

          <div className="footer-col address-col">
            <h4>Address</h4>
            <div className="contact-info">
              <p className="address-text">
                <strong>Reddiar Tools Private Limited</strong><br />
                No.220, MTH Road, Mannurpet, Ambattur estate,
                Near Bharat Petrol Bunk,<br /> Chennai - 600050.
              </p>
            </div>
          </div>

          <div className="footer-col contact-col">
            <h4>Contact Us</h4>
            <div className="contact-info">
              <div className="contact-item">
                <strong>Business Head Contact</strong>
                <p>
                  <a href="https://wa.me/919940384664" target="_blank" rel="noopener noreferrer" className="whatsapp-link">
                    <i className="fab fa-whatsapp"></i> +91 9940384664
                  </a>
                </p>
              </div>
              <div className="contact-item">
                <strong>Office Contact</strong>
                <p>
                  <a href="tel:04446606205" className="phone-link">
                    <i className="fas fa-phone-alt"></i> 044 46606205
                  </a>
                </p>
              </div>
              <div className="contact-item">
                <strong>Official Email Address</strong>
                <p>
                  <a href="mailto:contact@reddiartools.com" className="email-link">
                    <i className="fas fa-envelope"></i> contact@reddiartools.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-copyright">
          <p>
            &copy; Reddiar Tools. All Rights Reserved 2026. Developed by{" "}
            <a href="https://saitechnosolutions.com/" target="_blank" rel="noopener noreferrer" className="footer-dev-link">
              Sai Techno Solutions
            </a>.
          </p>
        </div>
      </footer>
    </section>
  );
};

export default Footer;
