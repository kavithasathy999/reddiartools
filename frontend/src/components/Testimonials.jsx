import React, { useEffect, useRef, useState } from "react";
import "./Testimonials.css";
import { FaStar, FaQuoteLeft, FaChevronLeft, FaChevronRight } from "react-icons/fa";

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);
  const sliderRef = useRef(null);
  const autoslideTimer = useRef(null);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "");

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/testimonials`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setTestimonials(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.log(err);
        setTestimonials([]);
      });
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            setIsVisible(true);
          }, 50);
        } else {
          setIsVisible(false);
        }
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      if (sectionRef.current) observer.unobserve(sectionRef.current);
    };
  }, []);

  const slideLeft = () => {
    if (sliderRef.current) {
      const card = sliderRef.current.querySelector(".testimonial-card");
      if (card) {
        const cardWidth = card.offsetWidth + 24;
        if (sliderRef.current.scrollLeft <= 0) {
          sliderRef.current.scrollTo({
            left: sliderRef.current.scrollWidth,
            behavior: "smooth",
          });
        } else {
          sliderRef.current.scrollBy({ left: -cardWidth, behavior: "smooth" });
        }
      }
    }
  };

  const slideRight = () => {
    if (sliderRef.current) {
      const card = sliderRef.current.querySelector(".testimonial-card");
      if (card) {
        const cardWidth = card.offsetWidth + 24;
        const maxScrollLeft = sliderRef.current.scrollWidth - sliderRef.current.clientWidth;
        if (sliderRef.current.scrollLeft >= maxScrollLeft - 5) {
          sliderRef.current.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          sliderRef.current.scrollBy({ left: cardWidth, behavior: "smooth" });
        }
      }
    }
  };

  const startAutoslide = () => {
    stopAutoslide(); 
    if (testimonials.length > 1) {
      autoslideTimer.current = setInterval(() => {
        slideRight();
      }, 4000); 
    }
  };

  const stopAutoslide = () => {
    if (autoslideTimer.current) {
      clearInterval(autoslideTimer.current);
    }
  };

  useEffect(() => {
    if (testimonials.length > 0) {
      startAutoslide();
    }
    return () => stopAutoslide();
  }, [testimonials]);

  return (
    <section
      ref={sectionRef}
      className={`testimonials-section ${isVisible ? "animate-in" : ""}`}
    >
      <div className="testimonials-container">
        <div className="testimonials-header">
          <span className="testimonials-badge">CLIENT TESTIMONIALS</span>
          <h2 className="testimonials-main-title">
            Trusted By <span className="text-highlight">Industrial Professionals</span>
          </h2>
          <p className="testimonials-intro">
            Delivering precision, durability, and performance for industries that demand excellence.
          </p>
        </div>

        <div 
          className="testimonials-slider-wrapper"
          onMouseEnter={stopAutoslide}
          onMouseLeave={startAutoslide}
          onTouchStart={stopAutoslide}
          onTouchEnd={startAutoslide}
        >
          {testimonials.length > 3 && (
            <button className="slider-arrow arrow-left" onClick={slideLeft} aria-label="Slide Left">
              <FaChevronLeft />
            </button>
          )}
          <div className="testimonials-cards" ref={sliderRef}>
            {testimonials.map((item, index) => (
              <div className="testimonial-card" key={item.id ?? index}>
                <div className="card-top-content">
                  <div className="card-header-row">
                    <FaQuoteLeft className="quote-icon" />
                    <div className="star-rating">
                      {[...Array(item.rating || 0)].map((_, i) => (
                        <FaStar key={i} />
                      ))}
                    </div>
                  </div>
                  <p className="review-text">"{item.review}"</p>
                </div>
                <div className="user-info-section">
                  <div className="user-details">
                    <h4 className="user-name">{item.name}</h4>
                    <p className="user-company">
                      {item.designation} @ {item.company}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {testimonials.length > 3 && (
            <button className="slider-arrow arrow-right" onClick={slideRight} aria-label="Slide Right">
              <FaChevronRight />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
