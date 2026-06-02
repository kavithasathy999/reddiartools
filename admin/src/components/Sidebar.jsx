import { NavLink, Link } from "react-router-dom";
import { 
  LuLayoutDashboard, LuImage, LuTags, LuPackage, 
  LuList, LuLayers, LuStar, LuFileText, LuSearch, LuMessageSquare
} from "react-icons/lu";
import logo from "/Reddiar Tools - LOGO.jpeg";
import "./Sidebar.css";

function Sidebar() {
  const NavItem = ({ to, icon, children }) => (
    <NavLink 
      to={to} 
      className={({ isActive }) => isActive ? "custom-nav-link active" : "custom-nav-link"}
    >
      <span className="nav-icon">{icon}</span>
      <span className="nav-text">{children}</span>
    </NavLink>
  );

  return (
    <aside className="sidebar d-none d-md-flex">
      <Link to="/" className="sidebar-logo-area" style={{ textDecoration: "none" }}>
        <img src={logo} alt="Logo" className="sidebar-logo-img" />
        <span className="logo-text">
          Reddiar <span className="admin-text">Admin</span>
        </span>
      </Link>
      <div className="sidebar-content">
        <NavItem to="/" icon={<LuLayoutDashboard />}>Dashboard</NavItem>
        <NavItem to="/banner" icon={<LuImage />}>Banner</NavItem>
        <div className="section-title">Master Products</div>
        <NavItem to="/brands" icon={<LuTags />}>Brands</NavItem>
        <NavItem to="/categories" icon={<LuList />}>Categories</NavItem>
        <NavItem to="/subcategories" icon={<LuLayers />}>Subcategories</NavItem>
        <NavItem to="/manage-products" icon={<LuPackage />}>Products</NavItem>
        <NavItem to="/testimonials" icon={<LuStar />}>Testimonials</NavItem>
        <NavItem to="/blogs" icon={<LuFileText />}>Blogs & Articles</NavItem>
        <NavItem to="/contact-enquiries" icon={<LuMessageSquare />}>Contact Enquiries</NavItem>
        
        <NavItem to="/seo-settings" icon={<LuSearch />}>Meta</NavItem>
      </div>
    </aside>
  );
}

export default Sidebar;
