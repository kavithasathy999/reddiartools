import { useRef, useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Header.css";

function Header() {
  const [showDropdown, setShowDropdown] = useState(false);
  const [profileImage, setProfileImage] = useState(null);

  const fileInputRef = useRef(null);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.warning(
        "Profile image must be less than or equal to 2MB"
      );
      return;
    }
    const formData = new FormData();
    formData.append("profile", file);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/profile/upload-profile`,
        formData
      );
      setProfileImage(res.data.imageUrl);
      toast.success(
        "Profile picture uploaded successfully"
      );
    } catch (err) {
      console.log(err);
      toast.error("Upload failed");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("adminLoggedIn");
    toast.success("Logged out successfully");
    setTimeout(() => {
      navigate("/");
      window.location.reload();
    }, 1200);
  };

  useEffect(() => {
   axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/profile/get-profile`, {params: { admin_id: 1 } })
      .then((res) => {
        if (res.data.profile_image) {
          setProfileImage(res.data.profile_image);
        }
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  return (
    <>
      <header className="top-header">
        <div className="header-title">
          Admin Portal
        </div>
        <div
          className="profile-wrapper"
          ref={dropdownRef}
        >
          <div
            className="user-profile-btn"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="profile-image"
              />
            ) : (
              <div className="user-avatar">A</div>
            )}
            <span className="fw-medium" style={{fontSize: "18px"}}>
              Admin
            </span>
          </div>

          {showDropdown && (
            <div className="profile-dropdown">
              <button
                className="dropdown-btn"
                onClick={() => fileInputRef.current.click()}
              >
                Upload Profile
              </button>
              <button
                className="dropdown-btn logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleImageUpload}
              />
            </div>
          )}
        </div>
      </header>
      <ToastContainer position="top-right" autoClose={1500} />
    </>
  );
}

export default Header;