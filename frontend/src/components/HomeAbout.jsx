import React, { useEffect, useRef } from 'react';
import './HomeAbout.css';
import { GiCutDiamond, GiGears, GiMechanicalArm } from 'react-icons/gi';
import { TbTool } from 'react-icons/tb';
import { HiArrowRight } from 'react-icons/hi';
import { MdPrecisionManufacturing, MdVerified } from 'react-icons/md';

const cards = [
  {
    id: 1,
    icon: <GiCutDiamond size={32} />,
    label: "CUTTING TOOLS",
    title: "CNC Inserts & Carbide Tools",
   
    image: "http://t4.ftcdn.net/jpg/03/27/63/85/360_F_327638579_BESaGTIJ0SZBThaoOGpq8PJy2L4xeb4f.jpg",
    stat: "200+",
    statLabel: "Insert Grades",
    tag: "Carbide · CBN · PCD",
  },
  {
    id: 2,
    icon: <GiMechanicalArm size={32} />,
    label: "WORKHOLDING",
    title: "Vices, Chucks & Fixtures",
  
    image: "https://media.istockphoto.com/id/1337180384/photo/man-working-toolbox.jpg?s=612x612&w=0&k=20&c=fd3crdkdaiZf6MNom4Nc4JnAp0lCaR-SA1TSggeEWEg=",
    stat: "16+",
    statLabel: "Vice Types",
    tag: "Vices · Chucks · Magnetic",
  },
  {
    id: 3,
    icon: <TbTool size={32} />,
    label: "TOOL HOLDERS",
    title: "ER Collets, Shrink Fit & Hydro",
  
    image: "https://media.istockphoto.com/id/673723668/photo/handsome-auto-service-workers.jpg?s=612x612&w=0&k=20&c=uSQVOvjatxrv2lujk1ydApTNOsyPfsHApKkZaY8Sq9M=",
    stat: "20+",
    statLabel: "Holder Types",
    tag: "ER · Shrink Fit · Hydro",
  },
  {
    id: 4,
    icon: <GiGears size={32} />,
    label: "HSS TOOLS",
    title: "Drills, Taps, End Mills & More",
  
    image: "https://www.flextur.com/wp-content/uploads/2022/04/workstation-900x600-1.webp",
    stat: "20+",
    statLabel: "HSS Categories",
    tag: "Drills · Taps · Reamers",
  },
];

const stats = [
  { value: "25+",   label: "Years Experience" },
  { value: "500+",  label: "Product Lines"    },
  { value: "1000+", label: "Clients Served"   },
  { value: "ISO",   label: "Certified Quality" },
];

const HomeAbout = () => {
  const activeIndexRef  = useRef(0);
  const autoIntervalRef = useRef(null);
  const cardRefs        = useRef([]);

  const updateCards = () => {
    const active = activeIndexRef.current;
    const total  = cards.length;
    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      const pos = (index - active + total) % total;
      card.style.zIndex        = total - pos;
      card.style.opacity       = pos > 2 ? '0' : pos === 2 ? '0.45' : '1';
      card.style.transform     = `translateX(${pos * 38}px) translateY(${pos * 6}px) scale(${1 - pos * 0.055})`;
      card.style.pointerEvents = pos === 0 ? 'none' : pos > 2 ? 'none' : 'auto';
      card.style.cursor        = pos === 0 ? 'default' : 'pointer';
    });
  };

  const resetAutoPlay = () => {
    if (autoIntervalRef.current) clearInterval(autoIntervalRef.current);
    autoIntervalRef.current = setInterval(() => {
      activeIndexRef.current = (activeIndexRef.current + 1) % cards.length;
      updateCards();
    }, 3200);
  };

  useEffect(() => {
    updateCards();
    resetAutoPlay();
    return () => clearInterval(autoIntervalRef.current);
  }, []);

  const handleClick = (index) => {
    const total = cards.length;
    const pos   = (index - activeIndexRef.current + total) % total;
    if (pos === 0) return;
    activeIndexRef.current = index;
    updateCards();
    resetAutoPlay();
  };

  return (
    <section className="ha-outer">
      <div className="ha-bg-grid" aria-hidden="true" />
      <div className="ha-slash" aria-hidden="true" />
      <div className="ha-container">
        <div className="ha-content">
          <div className="ha-eyebrow">
            <span className="ha-eyebrow__line" />
            <MdPrecisionManufacturing size={15} />
            <span>ABOUT REDDIAR TOOLS</span>
          </div>
          <h2 className="ha-title">
            Precision Tools<br />
            <span className="ha-title--accent">Built to Perform</span>
          </h2>
          <p className="ha-desc">
            For over 25 years, <strong>Reddiar Tools</strong> has been the trusted
            partner for CNC machinists, toolroom engineers and production workshops
            across South India. We supply ISO-certified carbide inserts, cutting tools,
            workholding solutions and HSS tools — everything your machine needs to cut
            right, every time.
          </p>
          <div className="ha-stats">
            {stats.map((s, i) => (
              <div className="ha-stat" key={i}>
                <span className="ha-stat__value">{s.value}</span>
                <span className="ha-stat__label">{s.label}</span>
              </div>
            ))}
          </div>
          <a className="ha-cta" href="/about">
            Learn More <HiArrowRight size={16} />
          </a>
        </div>

        <div className="ha-stack-area">
          {cards.map((card, index) => (
            <div
              key={card.id}
              className="ha-card"
              ref={(el) => (cardRefs.current[index] = el)}
              onClick={() => handleClick(index)}
            >
              <div className="ha-card__topbar" />
              <div className="ha-card__head">
                <span className="ha-card__icon">{card.icon}</span>
                <span className="ha-card__label">{card.label}</span>
              </div>
              <div className="ha-card__img-wrap">
                <img
                  src={card.image}
                  alt={card.title}
                  className="ha-card__img"
                />
              </div>
              <div className="ha-card__foot">
                <div className="ha-card__stat">
                  <span className="ha-card__stat-value">{card.stat}</span>
                  <span className="ha-card__stat-label">{card.statLabel}</span>
                </div>
                <span className="ha-card__tag">{card.tag}</span>
              </div>
            </div>
          ))}
          <div className="ha-dots">
            {cards.map((_, i) => (
              <button
                key={i}
                className="ha-dot"
                onClick={() => { activeIndexRef.current = i; updateCards(); resetAutoPlay(); }}
                aria-label={`Card ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeAbout;