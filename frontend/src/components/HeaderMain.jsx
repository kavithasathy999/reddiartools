import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Header.css";
import { FiChevronDown, FiSearch, FiMessageSquare, FiMenu } from "react-icons/fi";
import { GiGearHammer } from "react-icons/gi";
import { FaWrench } from "react-icons/fa";
import HeaderTopbar from "./HeaderTopbar";
import logo from "../../src/assets/Reddiar-Tools-LOGO.jpeg";


const mainMenu = [
  { label: "Home", to: "/", end: true  },
  { label: "About Us",    to: "/about",    end: false },
  { label: "Products", to: "/products", end: false },
  { label: "Blog",     to: "/blog",     end: false },
  { label: "Contact",  to: "/contact",  end: false },
];

function ToolLogo() {
  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", width: 46, height: 46 }}>
      <GiGearHammer size={46} style={{ color: "#1a6fb5", position: "absolute" }} />
      <FaWrench size={20} style={{ color: "#d0d8e4", position: "absolute", transform: "rotate(-35deg)", filter: "drop-shadow(0px 1px 2px rgba(0,0,0,0.5))" }} />
    </span>
  );
}

export default function HeaderMain({ onOpenMenu }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [dbCategories, setDbCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories`)
      .then(res => res.json())
      .then(data => {
        if(data && data.categories) {
          setDbCategories(data.categories);
        }
      })
      .catch(console.error);
  }, []);
  
  const inlineNavClass = ({ isActive }) =>
    isActive ? "inlinenav--link nav-is-active" : "inlinenav--link";

  const handleCategorySelect = (e) => {
    setSelectedCategory(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmedQuery = searchQuery.trim();

    if (trimmedQuery && selectedCategory) {
      navigate(`/products/category/${selectedCategory}`, {
        state: {
          searchQuery: trimmedQuery,
          selectedCategory,
          openCats: [selectedCategory],
          autoOpen: selectedCategory
        }
      });
      setSearchQuery("");
      return;
    }

    if (trimmedQuery) {
      navigate("/products", {
        state: {
          searchQuery: trimmedQuery
        }
      });
      setSearchQuery("");
      return;
    }

    if (selectedCategory) {
      navigate(`/products/category/${selectedCategory}`, {
        state: { openCats: [selectedCategory], autoOpen: selectedCategory }
      });
    }
  };

  return (
    <div className={`mainheader-wrap${collapsed ? " collapsed" : ""}`}>
      <HeaderTopbar />
      <div className="mainheader">
        <div className="container">
          <div className="mainheader--inner">
            <button className="offcanvasheader--menuopen--btn" onClick={onOpenMenu}>
              <FiMenu size={24} />
            </button>
            <div className="mainlogo--title">
              <NavLink className="mainlogo--link" to="/">
                <img src={logo} alt="Reddiar Tools Logo" className="mainlogo--image" />
              </NavLink>
            </div>
            <div className="headersearch--widget">
              <div className="headersearch--form">
                <div className="headerselect--categories">
                  <select className="headerselect--inner" value={selectedCategory} onChange={handleCategorySelect}>
                    <option value="">All Categories</option>
                    {dbCategories.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                  <span className="headerselect--chevron"><FiChevronDown size={14} /></span>
                </div>
                <form className="headersearch--box" onSubmit={handleSearchSubmit}>
                  <input 
                    className="headersearch--input" 
                    type="text" 
                    placeholder="Search For Products..." 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                  <button type="submit" className="headersearch--button"><FiSearch size={18} color="white" /></button>
                </form>
              </div>
            </div>
            <div className="headerenquiry--wrapper">
              <button 
                className="headerenquiry--btn" 
                type="button"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  navigate('/contact');
                }}
              >
                <FiMessageSquare size={16} />
                <span>Enquiry</span>
              </button>
            </div>
            <nav className="inlinenav" aria-label="Main navigation">
              <ul className="inlinenav--list">
                {mainMenu.map(item => (
                  <li key={item.label} className="inlinenav--item">
                    <NavLink 
                      to={item.to} 
                      end={item.end} 
                      className={inlineNavClass}
                      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
}
