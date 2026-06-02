import React, { useState, useEffect } from 'react';
import { FaArrowUp, FaWhatsapp } from 'react-icons/fa';
import './FloatingIcons.css';

const TopArrow = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 300);
    };
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="floating-container">
      {isVisible && (
        <>
          <a 
            href="https://wa.me/919940384464"
            className="floating-btn whatsapp-icon"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaWhatsapp />
          </a>
          <button className="floating-btn top-arrow" onClick={scrollToTop}>
            <FaArrowUp />
          </button>
        </>
      )}
    </div>
  );
};

export default TopArrow;