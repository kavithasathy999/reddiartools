import React from "react";
import "./WhyChoose.css";
import { FiAward, FiTool, FiUsers, FiShield, FiTruck } from "react-icons/fi";
import drillerVideo from "../assets/drillervideo.mp4";

const WhyChoose = () => {
  const features = [
    { id: 1, icon: <FiAward />, title: "One-Stop Tooling Source", desc: "Wide range of CNC & conventional (lathe) cutting tools and related products — all in one place." },
    { id: 2, icon: <FiTool />, title: "Leading Brands & Cost Economical Quality Alternative", desc: "Leading global brands and reliable proven alternatives for consistent performance and reduced cost." },
    { id: 3, icon: <FiUsers />, title: "Industry Experience & Support", desc: "Practical industry experience, technical knowledge, and tool selection support for every application." },
    { id: 4, icon: <FiShield />, title: "Competitive & Fair Pricing", desc: "Value-driven pricing with consistent supply to keep your operations running without interruption." },
    { id: 5, icon: <FiTruck />, title: "Quick Delivery & Ready Stock", desc: "Short lead times for special tools and ready stock of standard tools for fast dispatch." },
  ];

  return (
    <section className="whychoose-premium-wrapper">
      <div className="whychoose-container">
        <div className="whychoose-text-top">
          <span className="premium-badge">Engineering Excellence Backed By</span>
          <h2 className="premium-main-title">
            WHY CHOOSE REDDIAR TOOLS<br />
            <span className="gradient-text">Trust & Innovation</span>
          </h2>
          <p className="premium-subtitle">
            Delivering precision tooling solutions with unmatched reliability,
            customer support, and decades of industrial expertise.
          </p>
        </div>

        <div className="whychoose-split-bottom">
          <div className="whychoose-content-stack">
            <div className="premium-features-grid">
              {features.map((item) => (
                <div className="exclusive-card" key={item.id}>
                  <div className="icon-wrapper-gradient">{item.icon}</div>
                  <div className="card-info">
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="industrial-drill-right-flush">
            <video
              className="industrial-video-element-flush"
              autoPlay
              loop
              muted
              playsInline
            >
              <source src={drillerVideo} type="video/mp4" />
            </video>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChoose;