import { useState, useEffect, useRef } from "react";
import "./HeroSection.css";
import { GiCutDiamond, GiMechanicalArm, GiNeedleDrill } from "react-icons/gi";
import { HiArrowLeft, HiArrowRight } from "react-icons/hi";
import { Link } from "react-router-dom";

function AnimatedText({ text = "", baseDelay = 0, className = "" }) {
  if (!text) return null;
  const words = text.split(" ");
  let idx = 0;

  return (
    <span className={className}>
      {words.map((word, wi) => (
        <span key={wi} style={{ display: "inline-block", marginRight: "0.28em" }}>
          {[...word].map((ch, ci) => {
            const delay = baseDelay + idx++ * 0.02;
            return (
              <span key={ci} className="hero--letter-wrap">
                <span
                  className="hero--letter"
                  style={{ animationDelay: `${delay}s` }}
                >
                  {ch}
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

const icons = [
  {
    badgeIcon: <GiCutDiamond size={13} />,
    icon: <GiCutDiamond size={36} color="#e31e25" />
  },
  {
    badgeIcon: <GiMechanicalArm size={13} />,
    icon: <GiMechanicalArm size={36} color="#e31e25" />
  },
  {
    badgeIcon: <GiNeedleDrill size={13} />,
    icon: <GiNeedleDrill size={36} color="#e31e25" />
  }
];

export default function HeroSection() {
  const [slides, setSlides] = useState([]);
  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);
  const touchStartRef = useRef({ x: 0, y: 0 });
  
  useEffect(() => {
    const fetchBanner = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/banner/hero-content`);
        const data = await res.json();
        const formatted = data.map((item, i) => ({
          ...item,
          badgeIcon: icons[i % icons.length].badgeIcon,
          icon: icons[i % icons.length].icon
        }));
        setSlides(formatted);
      } catch (err) {
        console.error("Banner fetch failed", err);
      }
    };
    fetchBanner();
  }, []);

  useEffect(() => {
    if (!slides.length) return;
    timerRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timerRef.current);
  }, [slides]);

  if (!slides.length) return null;

  const restartAutoSlide = () => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4000);
  };

  const goToSlide = (nextSlide) => {
    setCurrent((prev) =>
      typeof nextSlide === "function" ? nextSlide(prev) : nextSlide
    );
    restartAutoSlide();
  };

  const goPrev = () => {
    goToSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    goToSlide((prev) => (prev + 1) % slides.length);
  };

  const handleTouchStart = (event) => {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event) => {
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY)) return;
    if (deltaX < 0) {
      goNext();
    } else {
      goPrev();
    }
  };

  const slide = slides[current];
  const imageUrl =
    slide.image?.startsWith("http")
      ? slide.image
      : `${import.meta.env.VITE_API_BASE_URL}${slide.image}`;

  return (
    <section
      className="hero--section"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="hero--bg-left" />
      <div className="hero--bg-right" />
      <div className="hero--bg-tint" />
      <div className="hero--slide-wrap">
        <button
          className="hero--arrow-btn hero--arrow-btn-left"
          type="button"
          aria-label="Previous slide"
          onClick={goPrev}
        >
          <HiArrowLeft size={22} />
        </button>
        <button
          className="hero--arrow-btn hero--arrow-btn-right"
          type="button"
          aria-label="Next slide"
          onClick={goNext}
        >
          <HiArrowRight size={22} />
        </button>
        <div className="hero--inner">
          <div className="hero--content">
            <p className="hero--tagline">
              <span className="hero--tagline-line" />
              <span className="hero--tagline-icon">{slide.badgeIcon}</span>
              <span className="hero--tagline-text">{slide.badge}</span>
            </p>
            <h2 className="hero--heading">
              <AnimatedText text={slide.heading} baseDelay={0.04} />
              <AnimatedText
                text={slide.headingAccent}
                baseDelay={0.1}
                className="hero--heading-accent"
              />
            </h2>
            <p className="hero--desc">{slide.desc}</p>
            <Link className="hero--btn" to="/products">
              Shop Now <HiArrowRight size={17} />
            </Link>
          </div>

          <div className="hero--image-wrap"> 
            <div className="hero--img-bg" />
            <div className="hero--illustration">
              <img
                src={imageUrl}
                alt="banner"
                className="hero--product-img"
              />
              <span className="hero--img-icon-badge">
                {slide.icon}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="hero--dots-nav">
        {slides.map((_, i) => (
          <button
            key={i}
            className={`hero--dot-btn ${i === current ? "active" : ""}`}
            onClick={() => goToSlide(i)}
          />
        ))}
      </div>
    </section>
  );
}
