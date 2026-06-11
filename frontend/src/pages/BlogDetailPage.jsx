import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { HiArrowNarrowLeft } from "react-icons/hi";
import Blogdetails from "../components/Blogdetails";
import SEO from "../components/SEO";
import "../components/Blogsection.css";
import "../components/Blogdetails.css";

export default function BlogDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    setStatus("loading");
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/blogs/details/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data) => {
        setBlog(data);
        setStatus("ready");
      })
      .catch(() => {
        setBlog(null);
        setStatus("error");
      });
  }, [slug]);

  const getImageUrl = (img) => {
    if (!img) return "https://placehold.co/600x400?text=No+Image";
    if (img.startsWith("http")) return img;
    return `${import.meta.env.VITE_API_BASE_URL}${img}`;
  };

  const rawDesc = blog?.description || "Read engineering insights from Reddiar Tools.";
  const metaDesc = rawDesc.length > 160 ? rawDesc.substring(0, 157) + "..." : rawDesc;

  return (
    <>
      <SEO
        pageKey="blog"
        data={blog}
        fallback={{
          meta_title: `${blog?.title || "Blog"} | Reddiar Tools`,
          meta_description: metaDesc,
          og_image: blog?.image_path || blog?.image ? getImageUrl(blog.image_path || blog.image) : "",
          og_type: "article"
        }}
      />
      {status === "loading" && <div className="bl-wrapper"><div className="bl-section">Loading blog...</div></div>}
      {status === "error" && (
        <div className="bl-wrapper">
          <div className="bl-section">
            <p>Blog not found.</p>
            <Link to="/blog" className="editorial-back-btn bottom-btn">
              <HiArrowNarrowLeft size={20} /> Back
            </Link>
          </div>
        </div>
      )}
      {blog && (
        <Blogdetails
          blog={blog}
          onBack={() => navigate("/blog", { state: { scrollToTop: true } })}
          getImageUrl={getImageUrl}
        />
      )}
    </>
  );
}
