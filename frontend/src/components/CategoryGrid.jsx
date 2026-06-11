import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  TbCpu,
  TbNeedle,
  TbRulerMeasure,
  TbArrowRight,
  TbSettingsAutomation
} from "react-icons/tb";
import "./CategoryGrid.css";

const categories = [
  { label: "CNC Tools", icon: TbCpu, matcher: (cat) => cat.label.toLowerCase().includes("cnc") },
  { label: "HSS Tools", icon: TbNeedle, matcher: (cat) => cat.label.toLowerCase().includes("hss") },
  { label: "Workholding Tools", icon: TbSettingsAutomation, matcher: (cat) => cat.label.toLowerCase().includes("workholding") },
  { label: "Measuring Instruments", icon: TbRulerMeasure, matcher: (cat) => cat.label.toLowerCase().includes("measuring") },
];


const AnimatedHeading = ({ text }) => {
  return (
    <h2 className="catgrid--title">
      {text.split("").map((char, index) => (
        <span
          key={index}
          className="letter"
          style={{ animationDelay: `${index * 0.05}s` }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </h2>
  );
};

export default function CategoryGrid() {
  const sectionRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [categoryData, setCategoryData] = useState({ categories: [], subcategoriesMap: {} });

  useEffect(() => {
    if (sessionStorage.getItem("returnToCategoryGrid") !== "true") return;

    sessionStorage.removeItem("returnToCategoryGrid");
    requestAnimationFrame(() => {
      sectionRef.current?.scrollIntoView({ block: "start" });
    });
  }, []);

  useEffect(() => {
    const fetchCategoryCounts = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/all`),
          fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories`)
        ]);
        const productsData = await productsRes.json();
        const categoriesData = await categoriesRes.json();
        setProducts(Array.isArray(productsData) ? productsData : []);
        setCategoryData({
          categories: categoriesData.categories || [],
          subcategoriesMap: categoriesData.subcategoriesMap || {}
        });
      } catch (error) {
        console.log(error);
      }
    };

    fetchCategoryCounts();
  }, []);

  const cards = useMemo(() => {
    return categories.map((category) => {
      const matchedCategories = categoryData.categories.filter(category.matcher);
      const targetCats = matchedCategories.map((cat) => cat.value);
      const allowedSubcategories = matchedCategories.reduce((map, cat) => {
        map[cat.value] = new Set(categoryData.subcategoriesMap[cat.value] || []);
        return map;
      }, {});
      const count = products.filter((product) => {
        if (!targetCats.includes(product.category_type)) return false;
        return allowedSubcategories[product.category_type]?.has(product.subcategory);
      }).length;

      return {
        ...category,
        count,
        targetCats
      };
    });
  }, [categoryData, products]);

  const handleViewAllClick = () => {
    sessionStorage.setItem("returnToCategoryGrid", "true");
  };

  return (
    <section className="catgrid--section" ref={sectionRef}>
      <div className="catgrid--container">
        <div className="catgrid--header">
          <AnimatedHeading text="Explore our Categories" />
          <p className="catgrid--sub">Professional-grade tools for every industrial application</p>
          <div className="catgrid--actions">
            <Link to="/products" className="catgrid--view-all" onClick={handleViewAllClick}>
              View All
              <TbArrowRight size={18} />
            </Link>
          </div>
        </div>

        <div className="catgrid--grid">
          {cards.map(({ label, icon: Icon, count, targetCats }) => (
            <Link key={label} to={targetCats[0] ? `/products/category/${targetCats[0]}` : "/products"} className="catgrid--card">
              <div className="catgrid--bg-overlay" />
              <Icon className="catgrid--icon-bg" />
              <div className="catgrid--content">
                <div className="catgrid--icon-main">
                  <Icon size={28} />
                </div>
                <h3 className="catgrid--label">{label}</h3>
                <p className="catgrid--count">{count} items available</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
