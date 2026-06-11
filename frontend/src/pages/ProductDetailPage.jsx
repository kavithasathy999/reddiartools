import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiInfo } from "react-icons/fi";
import SEO from "../components/SEO";
import "./ProductPage.css";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    setStatus("loading");
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/details/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data) => {
        setProduct(data);
        setStatus("ready");
      })
      .catch(() => {
        setProduct(null);
        setStatus("error");
      });
  }, [slug]);

  const title = product?.tool_name || product?.subcategory || "Product";
  const image = product?.product_image ? `${import.meta.env.VITE_API_BASE_URL}${product.product_image}` : "";
  const rawDesc = product?.summary_note || "Explore precision engineering tools from Reddiar Tools.";
  const metaDesc = rawDesc.length > 160 ? rawDesc.substring(0, 157) + "..." : rawDesc;

  return (
    <>
      <SEO
        pageKey="products"
        data={product}
        fallback={{
          meta_title: `${title} | Reddiar Tools`,
          meta_description: metaDesc,
          og_image: image,
          og_type: "product"
        }}
      />

      <section className="pp-hero">
        <div className="pp-hero__bg">
          <span className="pp-hero__circle pp-hero__circle--1" />
          <span className="pp-hero__circle pp-hero__circle--2" />
          <span className="pp-hero__circle pp-hero__circle--3" />
          <span className="pp-hero__circle pp-hero__circle--4" />
        </div>
        <div className="pp-hero__content">
          <p className="pp-hero__eyebrow">Product Details</p>
          <h1 className="pp-hero__title">{title}</h1>
          <nav className="pp-hero__breadcrumb">
            <Link to="/" className="pp-hero__bc-link">Home</Link>
            <span className="pp-hero__bc-sep">/</span>
            <Link to="/products" className="pp-hero__bc-link">Products</Link>
            <span className="pp-hero__bc-sep">/</span>
            <span className="pp-hero__bc-current">{title}</span>
          </nav>
        </div>
        <div className="pp-hero__wave">
          <svg viewBox="0 0 1440 90" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d="M0,45 C240,90 480,0 720,45 C960,90 1200,0 1440,45 L1440,90 L0,90 Z" fill="#f5f5f5" />
          </svg>
        </div>
      </section>

      <main className="prod-viewer-layout">
        {status === "loading" && <div className="prod-viewer-empty-state">Loading product...</div>}
        {status === "error" && <div className="prod-viewer-empty-state">Product not found.</div>}
        
        {product && (
          <div className="prod-viewer-wrapper">
            <Link to="/products" className="prod-viewer-back-action">
              <FiArrowLeft size={14} /> <span>Back to Products</span>
            </Link>
            <div className="prod-card-container">
              <div className="prod-card-media-panel">
                <img src={image} alt={title} className="prod-card-hero-image" />
              </div>
              <div className="prod-card-details-panel">
                <span className="prod-card-label-prefix">Industrial Tool Details</span>
                <span className="prod-card-category-tag">
                  Subcategory: {product.subcategory}
                </span>
                <h2 className="prod-card-main-heading">Tool name: {title}</h2>
                {product.summary_note && (
                  <div className="prod-card-alert-box">
                    <FiInfo size={16} />
                    <div className="prod-card-alert-text-wrapper">
                      <span className="prod-card-alert-label">Summary Note:</span>
                      <p className="prod-card-alert-desc">{product.summary_note}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
