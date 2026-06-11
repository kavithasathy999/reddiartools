import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import "./ProductPage.css";
import {
  FiSettings, FiTool,
  FiChevronDown, FiEye, FiArrowRight, FiX, FiSearch, FiInfo
} from "react-icons/fi";
import SEO from "../components/SEO";
import { productUrl, slugify } from "../utils/slugify";

const PRODUCTS_PER_PAGE = 12;

const getPaginationItems = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("start-ellipsis");
  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }
  if (end < totalPages - 1) pages.push("end-ellipsis");

  pages.push(totalPages);
  return pages;
};

function ProductDetailModal({ product, onClose }) {
  if (!product) return null;
  return (
    <div className="pp-modal-overlay" onClick={onClose}>
      <div className="pp-modal" onClick={(e) => e.stopPropagation()}>
        <button className="pp-modal__close" onClick={onClose}><FiX size={20} /></button>
        <div className="pp-modal__img-wrap">
          <img
            src={`${import.meta.env.VITE_API_BASE_URL}${product.product_image}`}
            alt={product.tool_name || product.subcategory}
            className="pp-modal__img"
          />
        </div>
        <div className="pp-modal__body">
          <span className="pp-modal__badge">
            <FiArrowRight size={11} />
            {product.subcategory}
          </span>
          <h2 className="pp-modal__title">
            {product.tool_name || product.subcategory}
          </h2>
          {product.summary_note && (
            <div className="pp-modal__note">
              <FiInfo size={13} />
              <p>{product.summary_note}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product, index, onView }) {
  const title = product.tool_name || product.subcategory;
  const handleCardClick = (event) => {
    if (event.target.closest(".pp-card__view-btn")) return;

    if (window.matchMedia("(max-width: 992px)").matches) {
      event.preventDefault();
      event.stopPropagation();
      onView(product);
      return;
    }

    event.preventDefault();
    event.stopPropagation();
  };

  const handleViewDetails = (event) => {
    event.preventDefault();
    event.stopPropagation();
    onView(product);
  };

  return (
    <div
      className="pp-card"
      style={{ animationDelay: `${index * 0.06}s` }}
      onClickCapture={handleCardClick}
    >
      <div className="pp-card__img-wrap">
        <img
          src={`${import.meta.env.VITE_API_BASE_URL}${product.product_image}`}
          alt={title}
          className="pp-card__real-img"
        />
        <div className="pp-card__overlay">
          <button className="pp-card__view-btn" type="button" onClick={handleViewDetails}>
            <FiEye size={15} />
            View Details
          </button>
        </div>
      </div>
      <div className="pp-card__body">
        <span className="pp-card__cat-badge">
          <FiArrowRight size={10} />
          {product.subcategory}
        </span>
        <h3 className="pp-card__title">{title}</h3>
        <div className="pp-card__bottom-bar" />
      </div>
    </div>
  );
}

function CategoryItem({ cat, openCatIds, activeSub, onToggleCat, onSelectSub }) {
  const isOpen = openCatIds.includes(cat.id);
  const { Icon } = cat;
  return (
    <div className="pp-cat-item">
      <button
        className={`pp-cat-header${isOpen ? " open active" : ""}`}
        onClick={() => onToggleCat(cat.id)}
      >
        <span className="pp-cat-icon"><Icon size={15} /></span>
        <span className="pp-cat-label">{cat.label}</span>
        <FiChevronDown
          size={14}
          className="pp-cat-chevron"
          style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.3s" }}
        />
      </button>
      <div className={`pp-cat-subitems${isOpen ? " open" : ""}`}>
        {cat.subcategories.map((sub) => (
          <div
            key={sub}
            className={`pp-cat-subitem${activeSub === sub ? " selected" : ""}`}
            onClick={() => onSelectSub(cat.id, sub)}
          >
            <FiArrowRight size={10} className="pp-subitem-arrow" />
            {sub}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProductPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { categorySlug, subcategorySlug } = useParams();
  const [products, setProducts] = useState([]);
  const [customData, setCustomData] = useState({ categories: [], subcategoriesMap: {} });
  const [allCategories, setAllCategories] = useState([]);
  const [openCatIds, setOpenCatIds] = useState(
    location.state?.openCats || []
  );
  const [activeCatId, setActiveCatId] = useState(null);
  const [activeSub, setActiveSub]     = useState(null);
  const [globalSearch, setGlobalSearch] = useState(location.state?.searchQuery || "");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (location.state?.openCats) {
      setOpenCatIds(location.state.openCats);
    }
    if (location.state?.searchQuery !== undefined) {
      const searchedCategory = location.state.selectedCategory || location.state.openCats?.[0] || null;
      setGlobalSearch(location.state.searchQuery);
      setActiveSub(null);
      setActiveCatId(searchedCategory);
      if (searchedCategory) {
        setOpenCatIds((prev) => prev.includes(searchedCategory) ? prev : [...prev, searchedCategory]);
      }
    }
  }, [location.state]);

  useEffect(() => {
    if (!categorySlug) {
      if (!location.state?.searchQuery) {
        setActiveCatId(null);
        setActiveSub(null);
      }
      return;
    }
    setActiveCatId(categorySlug);
    setOpenCatIds((prev) => prev.includes(categorySlug) ? prev : [...prev, categorySlug]);
    if (!location.state?.searchQuery) {
      setGlobalSearch("");
    }
  }, [categorySlug, location.state]);

  useEffect(() => {
    if (subcategorySlug && allCategories.length > 0) {
      const foundSub = allCategories
        .flatMap((cat) => cat.subcategories)
        .find((sub) => slugify(sub) === subcategorySlug);
      if (foundSub) {
        setActiveSub(foundSub);
      }
    } else if (!subcategorySlug) {
      setActiveSub(null);
    }
  }, [subcategorySlug, allCategories]);

  const handleToggleCat = (id) => {
    const isOpen = openCatIds.includes(id);
    if (isOpen) {
      setOpenCatIds((prev) => prev.filter((p) => p !== id));
      if (categorySlug === id) {
        navigate("/products");
      }
    } else {
      setOpenCatIds((prev) => [...prev, id]);
      navigate(`/products/category/${id}`);
    }
  };

  const handleSelectSub = (catId, sub) => { 
    setActiveCatId(catId); 
    setActiveSub(sub); 
    setGlobalSearch("");
    setOpenCatIds((prev) => prev.includes(catId) ? prev : [...prev, catId]); 
    navigate(`/products/category/${catId}/${slugify(sub)}`);
  };

  const handleClear = () => {
    setActiveCatId(null);
    setActiveSub(null);
    setGlobalSearch("");
    navigate("/products");
  };

  const dynamicCategoryIds = new Set(allCategories.map((cat) => cat.id));
  const dynamicSubcategoriesMap = allCategories.reduce((acc, cat) => {
    acc[cat.id] = new Set(cat.subcategories || []);
    return acc;
  }, {});

  let displayedProducts = products.filter((item) => {
    if (!dynamicCategoryIds.has(item.category_type)) return false;
    return dynamicSubcategoriesMap[item.category_type]?.has(item.subcategory);
  });
  if (globalSearch) {
    const q = globalSearch.toLowerCase();
    const searchCategory = categorySlug || activeCatId;
    if (searchCategory) {
      displayedProducts = displayedProducts.filter(item => 
        String(item.category_type || "").toLowerCase() === String(searchCategory).toLowerCase()
      );
    }
    displayedProducts = displayedProducts.filter(item => 
      (item.tool_name && item.tool_name.toLowerCase().includes(q)) || 
      (item.subcategory && item.subcategory.toLowerCase().includes(q))
    );
  } else if (subcategorySlug) {
    displayedProducts = displayedProducts.filter(item => 
      String(item.category_type || "").toLowerCase() === String(categorySlug).toLowerCase() && 
      slugify(item.subcategory) === subcategorySlug
    );
  } else if (categorySlug) {
    displayedProducts = displayedProducts.filter(item => 
      String(item.category_type || "").toLowerCase() === String(categorySlug).toLowerCase()
    );
  } else if (activeSub) {
    displayedProducts = displayedProducts.filter(item => 
      String(item.subcategory || "").toLowerCase() === String(activeSub).toLowerCase()
    );
  }

  const totalPages = Math.max(1, Math.ceil(displayedProducts.length / PRODUCTS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safeCurrentPage - 1) * PRODUCTS_PER_PAGE;
  const paginatedProducts = displayedProducts.slice(pageStartIndex, pageStartIndex + PRODUCTS_PER_PAGE);
  const paginationPages = getPaginationItems(safeCurrentPage, totalPages);

  const activeCatLabel = activeCatId ? allCategories.find((c) => c.id === activeCatId)?.label : null;
  const activeSubLabel = subcategorySlug
    ? allCategories.flatMap((cat) => cat.subcategories).find((sub) => slugify(sub) === subcategorySlug)
    : activeSub;
  const seoPageKey = subcategorySlug
    ? `subcategory-${categorySlug}-${subcategorySlug}`
    : categorySlug
      ? `category-${categorySlug}`
      : "products";

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [categorySlug, subcategorySlug, activeSub, globalSearch]);

  const fetchProducts = async () => {
    try {
      const [resProd, resCat] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/all`),
        fetch(`${import.meta.env.VITE_API_BASE_URL}/api/categories`).catch(() => null)
      ]);
      const dataProd = await resProd.json();
      setProducts(dataProd);
      if (resCat && resCat.ok) {
        const dataCat = await resCat.json();
        setCustomData(dataCat);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const categoriesMap = {};
    if (customData.categories) {
      customData.categories.forEach(cc => {
        if (!categoriesMap[cc.value]) {
          categoriesMap[cc.value] = {
            id: cc.value,
            label: cc.label,
            Icon: FiTool,
            subcategories: []
          };
        }
      });
    }
    if (customData.subcategoriesMap) {
      for (const catId in customData.subcategoriesMap) {
        if (categoriesMap[catId]) {
          customData.subcategoriesMap[catId].forEach(sub => {
            if (!categoriesMap[catId].subcategories.includes(sub)) {
              categoriesMap[catId].subcategories.push(sub);
            }
          });
        }
      }
    }
    setAllCategories(Object.values(categoriesMap));
  }, [customData]);
  
  return (
    <>
      <SEO
        pageKey={seoPageKey}
        fallback={{
          meta_title: activeSubLabel
            ? `${activeSubLabel} | Reddiar Tools`
            : activeCatLabel
              ? `${activeCatLabel} | Reddiar Tools`
              : "Products | Reddiar Tools",
          meta_description: "Explore CNC tools, HSS tools, measuring instruments, workholding products, and precision engineering tooling from Reddiar Tools."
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
          <p className="pp-hero__eyebrow">Precision Engineering</p>
          <h1 className="pp-hero__title">Our Products</h1>
          <nav className="pp-hero__breadcrumb">
            <a href="/" className="pp-hero__bc-link">Home</a>
            <span className="pp-hero__bc-sep">/</span>
            <span className="pp-hero__bc-current">Product</span>
          </nav>
        </div>
        <div className="pp-hero__wave">
          <svg viewBox="0 0 1440 90" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d="M0,45 C240,90 480,0 720,45 C960,90 1200,0 1440,45 L1440,90 L0,90 Z" fill="#f5f5f5" />
          </svg>
        </div>
      </section>

      <div className="pp-layout">
        <aside className="pp-sidebar">
          <div className="pp-sidebar__box">
            <h2 className="pp-sidebar__box-title">
              <FiSettings size={14} /> Categories
            </h2>
            {allCategories.map((cat) => (
              <CategoryItem
                key={cat.id}
                cat={cat}
                openCatIds={openCatIds}
                activeSub={activeSub}
                onToggleCat={handleToggleCat}
                onSelectSub={handleSelectSub}
              />
            ))}
          </div>
        </aside>

        <main className="pp-content">
          <div className="pp-section-header">
            <div className="pp-section-header__dot" />
            <h2 className="pp-section-header__title">SHOP BY <span>CATEGORIES</span></h2>
            <span className="pp-results-count">{displayedProducts.length} items</span>
          </div>
          {(activeSub || globalSearch || categorySlug || subcategorySlug) && (
            <div className="pp-filter-bar">
              <FiSearch size={13} />
              <span>Filtering:</span>
              {globalSearch ? (
                <span className="pp-filter-bar__tag">Search: "{globalSearch}"</span>
              ) : subcategorySlug ? (
                <>
                  {activeCatLabel && <span className="pp-filter-bar__tag">{activeCatLabel}</span>}
                  <span>›</span>
                  <span className="pp-filter-bar__tag">{activeSubLabel}</span>
                </>
              ) : categorySlug ? (
                <span className="pp-filter-bar__tag">{activeCatLabel || categorySlug}</span>
              ) : (
                <>
                  {activeCatLabel && <span className="pp-filter-bar__tag">{activeCatLabel}</span>}
                  <span>›</span>
                  <span className="pp-filter-bar__tag">{activeSub}</span>
                </>
              )}
              <button className="pp-filter-bar__clear" onClick={handleClear}>
                <FiX size={11} /> Clear
              </button>
            </div>
          )}
          <div className="pp-grid">
            {displayedProducts.length > 0 ? (
              paginatedProducts.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} onView={(product) => navigate(productUrl(product))} />
              ))
            ) : (
              <div className="pp-empty">
                <FiSearch size={38} className="pp-empty__icon" />
                <p className="pp-empty__text">No products found.</p>
              </div>
            )}
          </div>
          {displayedProducts.length > PRODUCTS_PER_PAGE && (
            <div className="pp-pagination" aria-label="Product pagination">
              <button
                className="pp-pagination__btn"
                type="button"
                disabled={safeCurrentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              >
                Previous
              </button>
              <div className="pp-pagination__pages">
                {paginationPages.map((page) => (
                  typeof page === "number" ? (
                    <button
                      key={page}
                      className={`pp-pagination__page${safeCurrentPage === page ? " active" : ""}`}
                      type="button"
                      aria-current={safeCurrentPage === page ? "page" : undefined}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ) : (
                    <span className="pp-pagination__ellipsis" key={page}>...</span>
                  )
                ))}
              </div>
              <button
                className="pp-pagination__btn"
                type="button"
                disabled={safeCurrentPage === totalPages}
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              >
                Next
              </button>
            </div>
          )}
        </main>
      </div>

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}
