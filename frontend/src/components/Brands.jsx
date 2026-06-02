import React, { useEffect, useState } from "react";
import "./Brands.css";

function Brands() {
  const [brandsData, setBrandsData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/brands`
        );
        const data = await response.json();
        setBrandsData(data);
      } catch (error) {
        console.log("Error Fetching Brands:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBrands();
  }, []);

  const doubledData = [...brandsData, ...brandsData];

  return (
    <section className="brands-page-section">
      <div className="container">
        <h2 className="brands-main-heading">
          Our Brands
        </h2>
      </div>
      <div className="brands-container">
        {loading ? (
          <div className="text-center py-5">
            Loading Brands...
          </div>
        ) : brandsData.length === 0 ? (
          <div className="text-center py-5">
            No Brands Available
          </div>
        ) : (
          <>
            <div className="slider-wrapper">
              <div className="slider-track animate-left">
                {doubledData.map((item, index) => (
                  <div
                    className="brand-card"
                    key={`left-${index}`}
                  >
                    <img
                      src={`${import.meta.env.VITE_API_BASE_URL}${item.brand_image}`}
                      alt={item.brand_name}
                      className="brand-logo-img"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="slider-wrapper">
              <div className="slider-track animate-right">
                {doubledData.map((item, index) => (
                  <div
                    className="brand-card"
                    key={`right-${index}`}
                  >
                    <img
                      src={`${import.meta.env.VITE_API_BASE_URL}${item.brand_image}`}
                      alt={item.brand_name}
                      className="brand-logo-img"
                    />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default Brands;