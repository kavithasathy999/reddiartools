import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import TopArrow from '../components/TopArrow';
import WhatsApp from '../components/Whatsapp';
import Blogdetails from './Blogdetails';
import './Blogsection.css';
import SEO from './SEO';
import { blogUrl } from '../utils/slugify';

const BlogSection = ({ limit }) => {
  const [blogs, setBlogs] = useState([]);
  const [active, setActive] = useState(null);
  const [internalSelectedBlog, setInternalSelectedBlog] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const currentSelectedBlog = location.state?.selectedBlog || internalSelectedBlog;

  const showButton = location.pathname === "/";

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/blogs`)
      .then(res => res.json())
      .then(data => setBlogs(data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (!limit && location.pathname === '/blog' && !currentSelectedBlog) {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      });
    }
  }, [limit, location.pathname, location.key, currentSelectedBlog]);

  const handleReadMoreClick = (e, blog) => {
    e.stopPropagation();
    navigate(blogUrl(blog));
  };

  const handleBackToList = () => {
    setInternalSelectedBlog(null);
    navigate('/blog', { state: { scrollToTop: true } });
  };

  const getImageUrl = (img) => {
    if (!img) return "https://placehold.co/600x400?text=No+Image";
    if (img.startsWith("http")) return img;
    return `${import.meta.env.VITE_API_BASE_URL}${img}`;
  };

  const displayedBlogs = limit ? blogs.slice(0, limit) : blogs;

  return (
    <>
      {!limit && (
        <SEO
          pageKey="blog"
          fallback={{
            meta_title: "Blogs & Articles | Reddiar Tools",
            meta_description: "Read Reddiar Tools blogs and engineering articles about CNC tools, machining, cutting tools, and tooling solutions."
          }}
        />
      )}
      {!limit && !currentSelectedBlog && (
        <section className="about-top-banner">
          <div className="pp-hero__bg">
            <span className="pp-hero__circle pp-hero__circle--1" />
            <span className="pp-hero__circle pp-hero__circle--2" />
            <span className="pp-hero__circle pp-hero__circle--3" />
            <span className="pp-hero__circle pp-hero__circle--4" />
          </div>
          <div className="container about-hero-content">
            <div className="about-title-wrapper">
              <p className="pp-hero__eyebrow">Latest Updates & Knowledge</p>
              <h1 className="about-title">Blogs & Articles</h1>
              <nav className="pp-hero__breadcrumb">
                <a href="/" className="pp-hero__bc-link">Home</a>
                <span className="pp-hero__bc-sep">/</span>
                <span className="pp-hero__bc-current">Blog</span>
              </nav>
            </div>
          </div>
          <div className="pp-hero__wave">
            <svg viewBox="0 0 1440 90" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
              <path d="M0,45 C240,90 480,0 720,45 C960,90 1200,0 1440,45 L1440,90 L0,90 Z" fill="#f4f3f0" />
            </svg>
          </div>
        </section>
      )}
      <section className="bl-wrapper">
        {currentSelectedBlog ? (
          <Blogdetails
            blog={currentSelectedBlog}
            onBack={handleBackToList}
            getImageUrl={getImageUrl}
          />
        ) : (
          <div className="bl-section">
            <div className="bl-header">
              <h2 className="bl-title">BLOGS & ARTICLES</h2>
              {showButton && (
                <button
                  className="bl-view-btn"
                  onClick={() => navigate("/blog")}
                >
                  View All Articles
                </button>
              )}
            </div>
            <div className="bl-cards">
              {displayedBlogs.map((blog, i) => (
                <div
                  key={blog.id || i}
                  className={`bl-card${active === i ? ' bl-card--active' : ''}`}
                  onClick={() => setActive(i)}
                >
                  <div className="bl-card__img-wrap">
                    <img src={getImageUrl(blog.image_path || blog.image)} alt={blog.title} className="bl-card__img" />
                  </div>
                  <div className="bl-card__body">
                    <h3 className="bl-card__title">
                      <Link to={blogUrl(blog)}>{blog.title}</Link>
                    </h3>
                    <p className="bl-card__desc">{blog.description}</p>
                    <button className="bl-card__read-more-trigger" onClick={(e) => handleReadMoreClick(e, blog)}>
                      READ MORE
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <WhatsApp />
        <TopArrow />
      </section>
    </>
  );
};

export default BlogSection;
