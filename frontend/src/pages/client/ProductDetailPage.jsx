import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { productService } from "../../services/productService";
import { toppingService } from "../../services/toppingService";
import { extractApiError } from "../../utils/errorHelper";
import {
  ICE_OPTIONS,
  SIZE_OPTIONS,
  SUGAR_OPTIONS,
  calculateSizePrice,
  formatCurrency,
} from "../../utils/formatters";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1558857563-b37cfb299e56?w=500";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [toppings, setToppings] = useState([]);
  const [size, setSize] = useState("M");
  const [sugarLevel, setSugarLevel] = useState("100%");
  const [iceLevel, setIceLevel] = useState("NORMAL");
  const [selectedToppingIds, setSelectedToppingIds] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedFeedback, setAddedFeedback] = useState("");

  useEffect(() => {
    async function loadDetail() {
      try {
        setLoading(true);
        setError("");
        const [productData, toppingsData] = await Promise.all([
          productService.getById(id),
          toppingService.getAll(),
        ]);
        setProduct(productData);
        setToppings(toppingsData);
      } catch (err) {
        setError(extractApiError(err, "Không tìm thấy thông tin món trà sữa").message);
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [id]);

  if (loading) {
    return <div className="panel-card">Đang tải chi tiết món trà sữa...</div>;
  }

  if (error || !product) {
    return (
      <div className="panel-card">
        <div className="alert-error">{error || "Không tìm thấy món."}</div>
        <Link to="/products" className="btn btn-primary">
          ← Quay lại Thực đơn
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.status === "OUT_OF_STOCK";
  const availableToppings = toppings.filter((t) => t.status !== "OUT_OF_STOCK");
  const selectedToppingObjects = toppings.filter((t) =>
    selectedToppingIds.includes(t.id)
  );
  const toppingPrice = selectedToppingObjects.reduce(
    (sum, t) => sum + Number(t.price || 0),
    0
  );
  const unitPrice = calculateSizePrice(product.price, size) + toppingPrice;

  const toggleTopping = (toppingId) => {
    setSelectedToppingIds((prev) =>
      prev.includes(toppingId)
        ? prev.filter((item) => item !== toppingId)
        : [...prev, toppingId]
    );
  };

  const handleAdd = (redirectToCart = false) => {
    addToCart({
      productId: product.id,
      productName: product.name,
      imageUrl: product.imageUrl || FALLBACK_IMAGE,
      size,
      sugarLevel,
      iceLevel,
      toppingIds: selectedToppingIds,
      toppingNames: selectedToppingObjects.map((t) => t.name),
      unitPrice,
      quantity: Math.max(1, Number(quantity) || 1),
    });
    if (redirectToCart) {
      navigate("/products");
    } else {
      setAddedFeedback("Đã thêm ly trà sữa vào giỏ hàng!");
    }
  };

  return (
    <div>
      <div style={{ marginBottom: "16px" }}>
        <Link to="/products" className="btn btn-outline">
          ← Quay lại Thực đơn
        </Link>
      </div>

      {addedFeedback && <div className="alert-success">{addedFeedback}</div>}

      <div className="detail-grid">
        <div>
          <img
            src={product.imageUrl || FALLBACK_IMAGE}
            alt={product.name}
            className="detail-img"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            {product.categoryName && (
              <span className="status-badge info">{product.categoryName}</span>
            )}
            <span className={`status-badge ${isOutOfStock ? "bad" : "ok"}`}>
              {isOutOfStock ? "Tạm hết hàng" : "Còn món"}
            </span>
          </div>

          <h1 style={{ margin: 0 }}>{product.name}</h1>
          <p style={{ margin: 0, color: "#6e5a4f" }}>
            {product.description || "Thức uống pha chế tươi ngon mỗi ngày."}
          </p>

          <div className="product-price" style={{ fontSize: "1.5rem" }}>
            {formatCurrency(unitPrice)}
          </div>

          <div className="option-group">
            <span className="option-label">Chọn Size:</span>
            <div className="chip-row">
              {SIZE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`chip-btn ${size === opt.value ? "selected" : ""}`}
                  onClick={() => setSize(opt.value)}
                  disabled={isOutOfStock}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div className="option-group">
              <span className="option-label">Mức Đường:</span>
              <select
                className="option-select"
                value={sugarLevel}
                onChange={(e) => setSugarLevel(e.target.value)}
                disabled={isOutOfStock}
              >
                {SUGAR_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    Đường {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="option-group">
              <span className="option-label">Mức Đá:</span>
              <select
                className="option-select"
                value={iceLevel}
                onChange={(e) => setIceLevel(e.target.value)}
                disabled={isOutOfStock}
              >
                {ICE_OPTIONS.map((ice) => (
                  <option key={ice.value} value={ice.value}>
                    {ice.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {availableToppings.length > 0 && (
            <div className="option-group">
              <span className="option-label">Chọn Topping thêm:</span>
              <div className="topping-list" style={{ maxHeight: "150px" }}>
                {availableToppings.map((t) => (
                  <div key={t.id} className="topping-item">
                    <label>
                      <input
                        type="checkbox"
                        checked={selectedToppingIds.includes(t.id)}
                        onChange={() => toggleTopping(t.id)}
                        disabled={isOutOfStock}
                      />
                      <span>{t.name}</span>
                    </label>
                    <span>+{formatCurrency(t.price)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card-actions">
            <input
              type="number"
              min={1}
              className="qty-input"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              disabled={isOutOfStock}
            />
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => handleAdd(false)}
              disabled={isOutOfStock}
            >
              🛒 Thêm vào giỏ
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleAdd(true)}
              disabled={isOutOfStock}
            >
              Đặt món ngay →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

