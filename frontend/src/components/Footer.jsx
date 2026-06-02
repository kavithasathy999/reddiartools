import React from "react";
import { Link } from "react-router-dom";
import logo from "../../src/assets/image1.png";
import {
  FaFacebookF,
  FaTwitter,
  FaInstagram,
  FaYoutube,
} from "react-icons/fa";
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
              Reddiar Tools is your trusted destination for premium quality industrial
              and hand tools. Browse our wide range of products, explore detailed
              specifications, enquire directly. We bring the right tools to right hands.
            </p>
            <div className="social-icons">
              <a href="#" aria-label="Facebook"><FaFacebookF /></a>
              <a href="#" aria-label="Twitter"><FaTwitter /></a>
              <a href="#" aria-label="Instagram"><FaInstagram /></a>
              <a href="#" aria-label="YouTube"><FaYoutube /></a>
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

          <div className="footer-col">
            <h4>Our Products</h4>
            <ul>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Hand Tools</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Power Tools</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Measuring Tools</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Safety Equipment</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>Industrial Tools</a></li>
            </ul>
          </div>

          <div className="footer-col contact-col">
            <h4>Contact Us</h4>
            <div className="contact-info">
              <p className="address-text">
                <strong>Reddiar Tools Private Limited</strong><br />
                No.220, MTH Road, Mannurpet, Ambattur estate,<br />
                Near Bharat Petrol Bunk, <br />Chennai - 600050.
              </p>
              <div class="contact-item">
                <strong>Business Head Contact</strong>
                <p>
                  <a href="https://wa.me/919940384664" target="_blank" rel="noopener noreferrer" class="whatsapp-link">
                    <i class="fab fa-whatsapp"></i> +91 9940384664
                  </a>
                </p>
              </div>
              <div class="contact-item">
                <strong>Office Contact</strong>
                <p>
                  <a href="https://wa.me/919940384464" target="_blank" rel="noopener noreferrer" class="whatsapp-link">
                    <i class="fab fa-whatsapp"></i> +91 9940384464,
                  </a><br />
                  <a href="tel:04446606205" class="phone-link">
                    <i class="fas fa-phone-alt"></i> 044 46606205
                  </a>
                </p>
              </div>
              <div className="contact-item">
                <strong>Official Email Address</strong>
                <p><a href="mailto:contact@reddiartools.com">contact@reddiartools.com</a></p>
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
