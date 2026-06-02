import { NavLink } from "react-router-dom";
import { FiX } from "react-icons/fi"; 
import "./OffcanvasMenu.css";

const mainMenu = [
  { label: "Home", to: "/", end: true },
  { label: "About Us", to: "/about", end: false }, 
  { label: "Products", to: "/products", end: false },
  { label: "Blog", to: "/blog", end: false },
  { label: "Contact", to: "/contact", end: false },
];

export default function OffcanvasMenu({ isOpen, onClose }) {
  return (
    <>
      <div className={`offcanvas-overlay ${isOpen ? "is-open" : ""}`} onClick={onClose} />
      <div className={`offcanvas-panel ${isOpen ? "is-open" : ""}`}>
        <div className="offcanvas-header">
          <span className="offcanvas-title">Menu</span>
          <button className="offcanvas-close" onClick={onClose}>
            <FiX size={28} />
          </button>
        </div>
        <nav className="offcanvas-nav">
          <ul className="offcanvas-list">
            {mainMenu.map((item) => (
              <li key={item.label} className="offcanvas-item">
                <NavLink 
                  to={item.to} 
                  className="offcanvas-link" 
                  onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); onClose(); }}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}