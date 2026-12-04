import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { categoryService } from "../../services/categoryService";
import { productService } from "../../services/productService";
import { formatCurrency } from "../../utils/formatters";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1558857563-b37cfb299e56?w=500";

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [productsData, categoriesData] = await Promise.all([
          productService.getAll(),
          categoryService.getAll(),
        ]);
        setFeaturedProducts(productsData.slice(0, 4));
        setCategories(categoriesData);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Không thể kết nối tới Product Service (cổng 8081). Hãy chắc chắn Backend đã khởi động."
        );
      }
    }
    loadHomeData();
  }, []);

  return (
    <div>
      <section className="hero-banner">
        <div>
          <span className="hero-tag">Lab 03 • Spring Boot Microservices + ReactJS</span>
          <h1>Trà Sữa Thành Phát — Tùy biến ly trà sữa chuẩn gu của bạn</h1>
          <p>
            Chọn món từ thực đơn tươi mới, tùy chỉnh Size S/M/L, % Đường, % Đá và
            thêm Topping yêu thích. Đơn hàng được xử lý đồng bộ giữa Order Service
            và Product Service.
          </p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <Link to="/products" className="btn btn-outline">
              🧋 Đặt món ngay
            </Link>
            <Link to="/admin" className="btn btn-primary">
              ⚙️ Trang quản trị
            </Link>
          </div>
        </div>

        <div className="hero-highlights">
          <div className="hero-stat">
            <strong>{categories.length || 4}+ Danh mục</strong>
            <span>Trà sữa, trà trái cây, macchiato, đá xay</span>
          </div>
          <div className="hero-stat">
            <strong>Size S / M / L</strong>
            <span>Tự động điều chỉnh giá ±5.000đ theo Size</span>
          </div>
          <div className="hero-stat">
            <strong>Đường &amp; Đá</strong>
            <span>Tùy chọn 0%–100% đường và mức đá linh hoạt</span>
          </div>
          <div className="hero-stat">
            <strong>Topping đa dạng</strong>
            <span>Trân châu, pudding, thạch phô mai, kem cheese</span>
          </div>
        </div>
      </section>

      {error && <div className="alert-error">{error}</div>}

      <section>
        <div className="section-header">
          <h2>🔥 Món nổi bật hôm nay</h2>
          <Link to="/products" className="btn btn-primary">
            Xem toàn bộ thực đơn →
          </Link>
        </div>

        <div className="product-grid">
          {featuredProducts.map((product) => (
            <article key={product.id} className="product-card">
              <div className="product-img-wrap">
                <img
                  src={product.imageUrl || FALLBACK_IMAGE}
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />
                {product.categoryName && (
                  <span className="product-category-badge">
                    {product.categoryName}
                  </span>
                )}
              </div>
              <div className="product-body">
                <h3 className="product-title">{product.name}</h3>
                <p className="product-desc">{product.description}</p>
                <div className="product-price">
                  {formatCurrency(product.price)}
                </div>
                <Link
                  to={`/products/${product.id}`}
                  className="btn btn-outline"
                  style={{ marginTop: "auto" }}
                >
                  Chi tiết &amp; Đặt món
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

