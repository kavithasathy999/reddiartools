import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { slugify } from "../utils/slugify";
import "./ExploreProducts.css";

const tabs = [
  { key: "recent", label: "RECENT" },
  { key: "bestSeller", label: "BEST SELLERS" },
  { key: "top", label: "TOP" },
  { key: "newArrivals", label: "NEW ARRIVALS" },
  { key: "topRating", label: "TOP RATING" },
];

const MAX_PRODUCTS_PER_TAB = 8;

const ArrowIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const getProductName = (product) =>
  product.tool_name || product.product_name || product.subcategory || "Product";

const ProductCard = ({ product, index, onCategoryClick }) => {
  const productName = getProductName(product);
  const handleCardClick = () => {
    onCategoryClick(product.category_type, product.subcategory);
  };

  return (
    <div
      className="pc-card"
      style={{
        animationDelay: `${index * 0.07}s`
      }}
      onClick={handleCardClick}
    >
      <div className="pc-card__corner pc-card__corner--tl" />
      <div className="pc-card__corner pc-card__corner--br" />
      <div className="pc-card__img-wrap">
        <img
          src={`${import.meta.env.VITE_API_BASE_URL}${product.product_image}`}
          alt={productName}
          className="pc-card__img"
        />
      </div>
      <div className="pc-card__body">
        {product.subcategory && (
          <span className="pc-card__cat-badge">
            {product.subcategory}
          </span>
        )}
        <h3 className="pc-card__name">
          {productName}
        </h3>
        <button 
          className="pc-card__btn" 
          onClick={(e) => {
            e.stopPropagation();
            handleCardClick();
          }}
        >
          View Category <ArrowIcon />
        </button>
      </div>
    </div>
  );
};

const ExploreProducts = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("bestSeller");

  const handleCategoryClick = (categoryType, subcategory) => {
    const subUrl = subcategory ? `/${slugify(subcategory)}` : "";
    navigate(`/products/category/${categoryType}${subUrl}`);
  };

  useEffect(() => {
    fetchProductsByCategory();
  }, [activeTab]);

  const fetchProductsByCategory = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/products/explore/${activeTab}`
      );
      const data = await response.json();
      if (Array.isArray(data)) {
        setProducts(data.slice(0, MAX_PRODUCTS_PER_TAB));
      } else {
        setProducts([]);
      }
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
      setProducts([]);
    }
  };

  return (
    <section className="ep-section">
      <div className="ep-header">
        <div className="ep-title-wrap">
          <span
            className="ep-title-mark"
            aria-hidden="true"
          >
            <span className="ep-title-mark__line" />
            <span className="ep-title-mark__dot" />
          </span>
          <h2 className="ep-title">
            <span className="ep-title--accent">
              EXPLORE
            </span>{" "}
            PRODUCTS
          </h2>
        </div>

        <nav
          className="ep-tabs"
          aria-label="Product tabs"
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={`ep-tab ${
                activeTab === tab.key
                  ? "ep-tab--active"
                  : ""
              }`}
              onClick={() =>
                setActiveTab(tab.key)
              }
            >
              {tab.label}
              {activeTab === tab.key && (
                <span className="ep-tab__bar" />
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="ep-grid">
        {products.map((product, i) => (
          <ProductCard
            key={product.id}
            product={product}
            index={i}
            onCategoryClick={handleCategoryClick}
          />
        ))}
      </div>

    </section>
  );
};

export default ExploreProducts;
