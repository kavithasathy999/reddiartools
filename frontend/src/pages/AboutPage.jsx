import { useEffect, useRef, useState } from "react";
import './AboutPage.css';
import { FiSettings } from "react-icons/fi";
import customersImg from "../assets/thousands_of_customers.png";
import worldImg from "../assets/world_wide_supply.png";
import aerospace from "../../src/assets/aerospace.jpg";
import automotive from "../../src/assets/automotive.jpg";
import machinery from "../../src/assets/heavymachinery.jpg";
import oilgas from "../../src/assets/oilandgas.jpg";
import railway from "../../src/assets/railway.jpg";
import surgical from "../../src/assets/surgical.jpg";
import fabrication from "../../src/assets/surgicalfabrication.jpg";
import marine from "../../src/assets/marines.jpg";
import construction from "../../src/assets/construction.jpg";
import renewable from "../../src/assets/renewable.jpg";
import TopArrow from '../components/TopArrow';
import WhatsApp from '../components/Whatsapp';
import SEO from '../components/SEO';

const AboutPage = () => {
  const statsRef = useRef(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    let interval;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          setCount(0);
          let start = 0;
          const end = 50;
          interval = setInterval(() => {
            start += 1;
            if (start >= end) {
              start = end;
              setCount(end);
              clearInterval(interval);
              return;
            }
            setCount(start);
          }, 50);
        }
      },
      { threshold: 0.5 }
    );
    if (statsRef.current) {
      observer.observe(statsRef.current);
    }
    return () => {
      if (statsRef.current) observer.unobserve(statsRef.current);
      if (interval) clearInterval(interval);
    };
  }, []);

  return (
    <div className="about-container">
      <SEO
        pageKey="about"
        fallback={{
          meta_title: "About Reddiar Tools | Engineering Tool Supplier Since 1972",
          meta_description: "Learn about Reddiar Tools, a trusted supplier of CNC tools, HSS tools, carbide cutting tools, and precision engineering products."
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
            <p className="pp-hero__eyebrow">Delivering Engineering Solutions Since 1972</p>
            <h1 className="about-title">About Us</h1>
            <nav className="pp-hero__breadcrumb">
              <a href="/" className="pp-hero__bc-link">Home</a>
              <span className="pp-hero__bc-sep">/</span>
              <span className="pp-hero__bc-current">About Us</span>
            </nav>
          </div>
        </div>
        <div className="pp-hero__wave">
          <svg viewBox="0 0 1440 90" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d="M0,45 C240,90 480,0 720,45 C960,90 1200,0 1440,45 L1440,90 L0,90 Z" fill="#ffffff" />
          </svg>
        </div>
      </section>
      <div className="container main-content">
        <section className="intro-section">
          <p className="intro-text">
            Started in 1972 by Mr. B.N. Bheema Reddy, Reddiar Tools Pvt Ltd as grown from Reddiar Tools Centre as one of the leading suppliers of engineering cutting tools in India. Over the years we have served thousands of customers ranging from small workshops to large manufacturing companies across the nation and other countries. Our customers are our priority, and we're committed to solve their tooling needs. We majorly deal in a wide range of engineering tools for CNC machines & conventional lathe machines, such as toolings, high speed (HSS) and carbide cutting tools, precision measuring instruments, power tools, hand tools, vices, chucks and other related products.
          </p>
        </section>
        <section className="leadership-row">
          <div className="leader-card">
            <h4>Mr. B.N. Bheema Reddy</h4>
            <span>Founder</span>
          </div>
          <div className="leader-card">
            <h4>Mr. B. Balaji</h4>
            <span>Director</span>
          </div>
        </section>
        <section className="premium-pillars-section">
          <div className="bg-flare-top" />
          <div className="bg-flare-bottom" />

          <div className="section-wrapper">
            <div className="section-header">
              <span className="section-badge">Our Foundations</span>
              <h2 className="section-title">Driven by Purpose & Value</h2>
              <p className="section-desc">
                Empowering the tooling industry through unmatched precision, sustainable customer relationships, and continuous adaptation.
              </p>
            </div>

            <div className="pillars-grid">
              <div className="pillar-card mission">
                <div className="card-bg-container">
                  <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80" alt="Mission background backdrop" className="card-backdrop-img" />
                  <div className="card-gradient-overlay" />
                </div>
                <div className="card-content">
                  <div className="pillar-icon-outer">
                    <div className="pillar-icon-inner">
                      <svg className="pillar-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="pillar-title">Mission</h3>
                  <ul className="pillar-list">
                    <li className="pillar-list-item">
                      <span className="pillar-bullet" />
                      <div>
                        <span className="list-primary-text">Deliver precision-driven solutions</span>
                        <span className="list-subtext">Providing reliable tools that enhance productivity and accuracy.</span>
                      </div>
                    </li>
                    <li className="pillar-list-item">
                      <span className="pillar-bullet" />
                      <div>
                        <span className="list-primary-text">Build long-term industrial trust</span>
                        <span className="list-subtext">Strengthening partnerships through consistency and quality service.</span>
                      </div>
                    </li>
                    <li className="pillar-list-item">
                      <span className="pillar-bullet" />
                      <div>
                        <span className="list-primary-text">Empower the manufacturing community</span>
                        <span className="list-subtext">Supporting sustainable growth for workshops, factories, and industrial sectors.</span>
                      </div>
                    </li>
                  </ul>
                </div>
                <div className="card-footer">
                  <span>Execute & Adapt</span>
                </div>
              </div>

              <div className="pillar-card vision">
                <div className="card-bg-container">
                  <img src="https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80" alt="Vision background backdrop" className="card-backdrop-img" />
                  <div className="card-gradient-overlay" />
                </div>
                <div className="card-content">
                  <div className="pillar-icon-outer">
                    <div className="pillar-icon-inner">
                      <svg className="pillar-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="pillar-title">Vision</h3>
                  <ul className="pillar-list">
                    <li className="pillar-list-item">
                      <span className="pillar-bullet" />
                      <div>
                        <span className="list-primary-text">Focus on customer value</span>
                        <span className="list-subtext">Delivering continuous utility and excellence.</span>
                      </div>
                    </li>
                    <li className="pillar-list-item">
                      <span className="pillar-bullet" />
                      <div>
                        <span className="list-primary-text">Nurture decades of trust</span>
                        <span className="list-subtext">Building lifelong industry relationships.</span>
                      </div>
                    </li>
                    <li className="pillar-list-item">
                      <span className="pillar-bullet" />
                      <div>
                        <span className="list-primary-text">Prosper the community</span>
                        <span className="list-subtext">Fostering sustainable industrial growth.</span>
                      </div>
                    </li>
                  </ul>
                </div>
                <div className="card-footer">
                  <span>Future State</span>
                </div>
              </div>

              <div className="pillar-card values">
                <div className="card-bg-container">
                  <img src="https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&q=80" alt="Values background backdrop" className="card-backdrop-img" />
                  <div className="card-gradient-overlay" />
                </div>
                <div className="card-content">
                  <div className="pillar-icon-outer">
                    <div className="pillar-icon-inner">
                      <svg className="pillar-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="pillar-title">Core Values</h3>
                  <ul className="pillar-list">
                    <li className="pillar-list-item">
                      <span className="pillar-bullet" />
                      <div>
                        <span className="list-primary-text"><strong>Products:</strong> The right job at right price.</span>
                        <span className="list-subtext">High-grade industrial components engineered to precision.</span>
                      </div>
                    </li>
                    <li className="pillar-list-item">
                      <span className="pillar-bullet" />
                      <div>
                        <span className="list-primary-text"><strong>Customers:</strong> We listen & respect needs.</span>
                        <span className="list-subtext">A feedback-driven approach ensuring customized satisfaction.</span>
                      </div>
                    </li>
                    <li className="pillar-list-item">
                      <span className="pillar-bullet" />
                      <div>
                        <span className="list-primary-text"><strong>Service:</strong> Accountable delivery.</span>
                        <span className="list-subtext">On-time commitment with absolute support accountability.</span>
                      </div>
                    </li>
                  </ul>
                </div>
                <div className="card-footer">
                  <span>Standard Principles</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="premium-industries-section">
          <div className="premium-section-header">
            <h2 className="premium-section-title">
              <span className="title-highlight">Industries</span><span className="title-subhighlight"> We Majorly Serve</span>
            </h2>
            <div className="title-underline"></div>
          </div>

          <div className="premium-industry-gallery">
            {[
              { img: aerospace, title: "Aerospace & Defense", span: "grid-row-2" },
              { img: automotive, title: "Automotive", span: "grid-row-1" },
              { img: machinery, title: "Heavy Machinery", span: "grid-row-1" },
              { img: oilgas, title: "Oil & Gas", span: "grid-row-2" },
              { img: railway, title: "Railway", span: "grid-row-1" },
              { img: surgical, title: "Surgical", span: "grid-row-1" },
              { img: fabrication, title: "Metal Fabrication", span: "grid-row-1" },
              { img: marine, title: "Marine", span: "grid-row-2" },
              { img: construction, title: "Construction", span: "grid-row-1" },
              { img: renewable, title: "Renewable Energy", span: "grid-row-1" },
            ].map((ind, idx) => (
              <div key={idx} className={`premium-industry-card ${ind.span}`}>
                <img src={ind.img} alt={ind.title} className="industry-image" />
                <div className="industry-content-overlay">
                  <h4>{ind.title}</h4>
                  <div className="industry-hover-line"></div>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="about-stats-premium" ref={statsRef}>
          <div className="container stats-flex">
            <div className="stat-unit">
              <div className="stat-icon-wrapper">
                <div className="counter-box">
                  <h2>{count}+</h2>
                  <p>Years of Experience</p>
                </div>
              </div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-unit">
              <div className="stat-icon-wrapper">
                <img src={customersImg} alt="Thousands" />
              </div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-unit">
              <div className="stat-icon-wrapper">
                <img src={worldImg} alt="World Wide" />
              </div>
            </div>
          </div>
        </section>
        <section className="global-presence-section">
          <div className="section-divider">
            <FiSettings className="divider-icon" />
            <h3>Our Global Presence</h3>
          </div>
          <div className="global-map-wrapper">
            {/* Overlay to cover Google Maps branding buttons */}
            {/* <div className="map-overlay-top-right" /> */}
            {/* <div className="map-overlay-bottom-left" /> */}
            <iframe
              title="Reddiar Tools Global Presence"
              src="https://www.google.com/maps/d/u/3/embed?mid=1Ie7JErUSPqdWbATDkrdkQvWGKAau8EE&ehbc=2E312F"
              width="100%"
              height="520"
              style={{ border: 0, borderRadius: "18px", display: "block" }}
              allowFullScreen=""
              loading="lazy"
            ></iframe>
          </div>
        </section>
      </div>
      <WhatsApp />
      <TopArrow />
    </div>
  );
};

export default AboutPage;
