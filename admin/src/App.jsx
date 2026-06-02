import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./components/Dashboard";
import Banner from "./pages/Banner";
import Category from "./components/Category";
import Subcategory from "./components/Subcategory";
import Brands from "./components/Brands/Brands";
import Testimonials from "./components/Testimonials/Testimonials";
import ManageProducts from "./pages/Products/ManageProducts";
import Blogs from "./pages/Blogs";
import SeoSettings from "./pages/SeoSettings";
import Contactmanagement from "./pages/Contactmanagement";
import "./App.css";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const loginStatus = sessionStorage.getItem("adminLoggedIn");
    if (loginStatus === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLoginSuccess = () => {
    sessionStorage.setItem("adminLoggedIn", "true");
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("adminLoggedIn");
    setIsAuthenticated(false);
  };

  return (
    <Routes>
      {/* Login Page (public) */}
      <Route
        path="/login"
        element={<LoginPage onLoginSuccess={handleLoginSuccess} />}
      />

      {/* Protected Admin Pages */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <div className="admin-layout-wrapper">
              <Sidebar />
              <div className="main-content-wrapper">
                <Header handleLogout={handleLogout} />
                <main className="dashboard-container">
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/banner" element={<Banner />} />
                    <Route path="/categories" element={<Category />} />
                    <Route path="/subcategories" element={<Subcategory />} />
                    <Route path="/brands" element={<Brands />} />
                    <Route path="/testimonials" element={<Testimonials />} />
                    <Route path="/manage-products" element={<ManageProducts />} />
                    <Route path="/blogs" element={<Blogs />} />
                    <Route path="/seo-settings" element={<SeoSettings />} />
                    <Route path="/contact-enquiries" element={<Contactmanagement />} />
                  </Routes>
                </main>
              </div>
            </div>
          </ProtectedRoute>
        }
      />

      {/* Default route → Redirect to login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
