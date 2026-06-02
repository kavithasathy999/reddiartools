import React, { useEffect, useRef, useState } from "react";
import Understand_Requirement from '../../src/assets/understand_requirement.png';
import Select_Right_Tools from '../../src/assets/select_right_tools.png';
import Deliver_Solutions from '../../src/assets/deliver_solutions.png';
import Customer_Success from '../../src/assets/customer_Success.png';
import "./Process.css";

const Process = () => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(false);
          setTimeout(() => setIsVisible(true), 50);
        }
      },
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      if (sectionRef.current) observer.unobserve(sectionRef.current);
    };
  }, []);

  const processSteps = [
    {
      number: "01",
      image: Customer_Success,
      title: "Enquiry",
      description: "Reach us easily via Email, WhatsApp, Call, or our online enquiry form.",
    },
    {
      number: "02",
      image: Understand_Requirement,
      title: "Quote & Availability",
      description: "Our team checks for the required size, grade, and brand — then responds with a competitive quote.",
    },
    {
      number: "03",
      image: Select_Right_Tools,
      title: "Purchase & Invoicing",
      description: "Confirm your order and receive a clear invoice for seamless purchasing.",
    },
    {
      number: "04",
      image: Deliver_Solutions,
      title: "Delivery",
      description: "Products delivered through multiple modes as per your preferred and convenient means.",
    },
  ];

  return (
    <section ref={sectionRef} className={`process-section ${isVisible ? "process-show" : ""}`}>
      <div className="process-container">
        <div className="process-header">
          <span className="process-badge">Delivering Precision Through</span>
          <h2 className="process-main-title">
            Our Process <br />
            <span className="text-gradient">A Proven Workflow</span>
          </h2>
          <p className="process-intro">
            From understanding industrial requirements to delivering trusted
            tooling solutions, our process is built around quality, reliability,
            and customer satisfaction.
          </p>
        </div>

        <div className="gear-flow-container">
          {processSteps.map((step, index) => (
            <React.Fragment key={index}>
              <div className="gear-node">
                <h4 className="gear-top-title">{step.title}</h4>
                <div className="gear-outer">
                  <div className="gear-teeth"></div>
                  <div className="gear-inner">
                    <span className="step-num">{step.number}</span>
                    <div className="gear-image-holder">
                      <img src={step.image} alt={step.title} />
                    </div>
                  </div>
                </div>
                <div className="gear-content">
                  <p>{step.description}</p>
                </div>
              </div>

              {index < processSteps.length - 1 && (
                <div className={`process-connector process-connector-${index}`}></div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Process;