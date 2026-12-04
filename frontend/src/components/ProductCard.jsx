import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ICE_OPTIONS,
  SIZE_OPTIONS,
  SUGAR_OPTIONS,
  calculateSizePrice,
  formatCurrency,
} from "../utils/formatters";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1558857563-b37cfb299e56?w=500";

export default function ProductCard({ product, toppings, onAddToCart }) {
  const [size, setSize] = useState("M");
  const [sugarLevel, setSugarLevel] = useState("100%");
  const [iceLevel, setIceLevel] = useState("NORMAL");
  const [selectedToppingIds, setSelectedToppingIds] = useState([]);
  const [quantity, setQuantity] = useState(1);

  const isOutOfStock = product.status === "OUT_OF_STOCK";

  const availableToppings = toppings.filter((t) => t.status !== "OUT_OF_STOCK");

  const toggleTopping = (toppingId) => {
    setSelectedToppingIds((prev) =>
      prev.includes(toppingId)
        ? prev.filter((id) => id !== toppingId)
        : [...prev, toppingId]
    );
  };

  const selectedToppingObjects = toppings.filter((t) =>
    selectedToppingIds.includes(t.id)
  );
  const toppingPrice = selectedToppingObjects.reduce(
    (sum, t) => sum + Number(t.price || 0),
    0
  );
  const unitPrice = calculateSizePrice(product.price, size) + toppingPrice;

  const handleAdd = () => {
    const qty = Math.max(1, Number(quantity) || 1);
    onAddToCart({
      productId: product.id,
      productName: product.name,
      imageUrl: product.imageUrl || FALLBACK_IMAGE,
      size,
      sugarLevel,
      iceLevel,
      toppingIds: selectedToppingIds,
      toppingNames: selectedToppingObjects.map((t) => t.name),
      unitPrice,
      quantity: qty,
    });
    setQuantity(1);
  };

  return (
    <article className="product-card">
      <div className="product-img-wrap">
        <img
          src={product.imageUrl || FALLBACK_IMAGE}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />
        {product.categoryName && (
          <span className="product-category-badge">{product.categoryName}</span>
        )}
        <span
          className={`product-status-badge ${isOutOfStock ? "out" : "available"}`}
        >
          {isOutOfStock ? "Tạm hết" : "Còn món"}
        </span>
      </div>

      <div className="product-body">
        <h3 className="product-title">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="product-desc">
          {product.description || "Thức uống pha chế tươi ngon mỗi ngày."}
        </p>

        <div className="product-price">{formatCurrency(unitPrice)}</div>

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
                {opt.value}
              </button>
            ))}
          </div>
        </div>

        <div className="option-group">
          <span className="option-label">Mức Đường / Mức Đá:</span>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
            <select
              className="option-select"
              value={sugarLevel}
              onChange={(e) => setSugarLevel(e.target.value)}
              disabled={isOutOfStock}
              aria-label="Mức đường"
            >
              {SUGAR_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  Đường {s}
                </option>
              ))}
            </select>
            <select
              className="option-select"
              value={iceLevel}
              onChange={(e) => setIceLevel(e.target.value)}
              disabled={isOutOfStock}
              aria-label="Mức đá"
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
            <span className="option-label">Topping thêm:</span>
            <div className="topping-list">
              {availableToppings.map((topping) => (
                <div key={topping.id} className="topping-item">
                  <label>
                    <input
                      type="checkbox"
                      checked={selectedToppingIds.includes(topping.id)}
                      onChange={() => toggleTopping(topping.id)}
                      disabled={isOutOfStock}
                    />
                    <span>{topping.name}</span>
                  </label>
                  <span>+{formatCurrency(topping.price)}</span>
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
            aria-label="Số lượng"
          />
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={handleAdd}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? "Hết hàng" : "🛒 Thêm vào giỏ"}
          </button>
        </div>
      </div>
    </article>
  );
}

