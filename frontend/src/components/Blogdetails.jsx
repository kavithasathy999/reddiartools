import { useEffect } from 'react';
import { HiArrowNarrowLeft } from 'react-icons/hi';
import { FaUserCircle, FaRegCalendarAlt } from 'react-icons/fa';
import './Blogdetails.css';

const Blogdetails = ({ blog, onBack, getImageUrl }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [blog]);

  const displayYear = blog.year || new Date().getFullYear();

  return (
    <div className="editorial-blog-page">
      <section className="editorial-hero">
        <div className="editorial-hero-image-wrapper">
          <img 
            src={getImageUrl(blog.image_path || blog.image)} 
            alt={blog.title} 
            className="editorial-hero-image"
          />
          <div className="editorial-hero-overlay"></div>
        </div>
        
        <div className="editorial-hero-content container">
          <span className="editorial-category">Engineering Insights</span>
          <h1 className="editorial-title">{blog.title}</h1>
          
          <div className="editorial-meta">
            <div className="editorial-meta-item">
              <FaUserCircle className="editorial-meta-icon" />
              <span>{blog.author || "Admin"}</span>
            </div>
            <div className="editorial-meta-item">
              <FaRegCalendarAlt className="editorial-meta-icon" />
              <span>{blog.day || "19"} {blog.month || "MAY"} {displayYear}</span>
            </div>
          </div>
        </div>
      </section>

      <main className="editorial-main-content">
        <div className="editorial-body">
          {blog.description?.split('\n').map((paragraph, index) => {
            if (!paragraph.trim()) return null;
            return <p key={index}>{paragraph}</p>;
          })}
        </div>
        
        <div className="editorial-bottom-nav">
          <button onClick={onBack} className="editorial-back-btn bottom-btn">
            <HiArrowNarrowLeft size={20} /> Back
          </button>
        </div>
      </main>
    </div>
  );
};

export default Blogdetails;
