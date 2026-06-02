import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Image, 
  Building, 
  Clock, 
  Star, 
  Award, 
  Sparkles, 
  ThumbsUp, 
  MessageSquare, 
  Package,
  MessageCircle,  
  FileText 
} from "lucide-react";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState({
    banners: 0,
    brands: 0,
    recent: 0,
    bestSellers: 0,
    top: 0,
    newArrivals: 0,
    topRating: 0,
    testimonials: 0,
    manageProducts: 0,
    blogs: 0,
  });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [
          bannersRes, brandsRes, recentRes, bestSellersRes, topRes, 
          newArrivalsRes, topRatingRes, testimonialsRes, productsRes, blogsRes
        ] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_BASE_URL}/api/banner/hero-content`).then(r => r.json().catch(() => [])),
          fetch(`${import.meta.env.VITE_API_BASE_URL}/api/brands`).then(r => r.json().catch(() => [])),
          fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/explore/recent`).then(r => r.json().catch(() => [])),
          fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/explore/bestSeller`).then(r => r.json().catch(() => [])),
          fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/explore/top`).then(r => r.json().catch(() => [])),
          fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/explore/newArrivals`).then(r => r.json().catch(() => [])),
          fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/explore/topRating`).then(r => r.json().catch(() => [])),
          fetch(`${import.meta.env.VITE_API_BASE_URL}/api/testimonials`).then(r => r.json().catch(() => [])),
          fetch(`${import.meta.env.VITE_API_BASE_URL}/api/products/all`).then(r => r.json().catch(() => [])),
          fetch(`${import.meta.env.VITE_API_BASE_URL}/api/blogs`).then(r => r.json().catch(() => [])),
        ]);

        const getCount = (res) => Array.isArray(res) ? res.length : (res && res.data && Array.isArray(res.data) ? res.data.length : 0);

        setCounts({
          banners: getCount(bannersRes),
          brands: getCount(brandsRes),
          recent: getCount(recentRes),
          bestSellers: getCount(bestSellersRes),
          top: getCount(topRes),
          newArrivals: getCount(newArrivalsRes),
          topRating: getCount(topRatingRes),
          testimonials: getCount(testimonialsRes),
          manageProducts: getCount(productsRes),
          blogs: getCount(blogsRes),
        });
      } catch (err) {
        console.error("Error fetching dashboard counts:", err);
      }
    };
    fetchCounts();
  }, []);

  const statCards = [
    { title: "Banners", count: counts.banners, path: "/banner", icon: <Image size={32} color="#FF6B6B" /> },         
    { title: "Brands", count: counts.brands, path: "/brands", icon: <Building size={32} color="#4ECDC4" /> },       
    { title: "Recent Products", count: counts.recent, path: "/manage-products", icon: <Clock size={32} color="#FFA500" /> }, 
    { title: "Best Sellers", count: counts.bestSellers, path: "/manage-products", icon: <Star size={32} color="#FFD700" /> }, 
    { title: "Top Products", count: counts.top, path: "/manage-products", icon: <Award size={32} color="#845EC2" /> },          
    { title: "New Arrivals", count: counts.newArrivals, path: "/manage-products", icon: <Sparkles size={32} color="#2ECC71" /> }, 
    { title: "Top Rating", count: counts.topRating, path: "/manage-products", icon: <ThumbsUp size={32} color="#1E90FF" /> },
    { title: "Testimonials", count: counts.testimonials, path: "/testimonials", icon: <MessageSquare size={32} color="#FF8C00" /> }, 
    { title: "Manage Products", count: counts.manageProducts, path: "/manage-products", icon: <Package size={32} color="#E91E63" /> }, 
    { title: "Testimonials", count: counts.testimonials, path: "/testimonials", icon: <MessageCircle size={32} color="#FF5722" /> },
    { title: "Blogs", count: counts.blogs, path: "/blogs", icon: <FileText size={32} color="#009688" /> },          
  ];

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-header">
        <h1>Dashboard Overview</h1>
        <p style={{color:"#e31e25"}}>Monitor and manage your application data</p>
      </div>
      <div className="dashboard-grid">
        {statCards.map((card, index) => (
          <div 
            key={index} 
            className="dashboard-card"
            onClick={() => navigate(card.path)}
          >
            <div className="card-icon">{card.icon}</div>
            <div className="card-content">
              <h3>{card.title}</h3>
              <p className="card-count">{card.count}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
