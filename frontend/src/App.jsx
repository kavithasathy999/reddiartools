import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import HeaderMain from "./components/HeaderMain";
import OffcanvasMenu from "./components/OffcanvasMenu";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import BlogSection from "./components/Blogsection";
import ProductPage from "./pages/ProductPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import BlogDetailPage from "./pages/BlogDetailPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import "./components/Header.css";

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);
  return (
    <>
      <HeaderMain onOpenMenu={toggleMenu} />
      <OffcanvasMenu isOpen={isMenuOpen} onClose={closeMenu} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/blog" element={<BlogSection />} />
        <Route path="/blog/:slug" element={<BlogDetailPage />} />
        <Route path="/products" element={<ProductPage />} />
        <Route path="/products/category/:categorySlug" element={<ProductPage />} />
        <Route path="/products/category/:categorySlug/:subcategorySlug" element={<ProductPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Routes>

      <Footer />
    </>
  );
}
