import { PAYMENT_METHODS, formatCurrency, getIceLabel } from "../utils/formatters";

export default function Cart({
  items,
  totalAmount,
  customerInfo,
  onChangeCustomerInfo,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSubmitOrder,
  loading,
}) {
  const totalCups = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <aside className="cart-panel">
      <div className="cart-header">
        <h3>🛒 Giỏ hàng ({totalCups} ly)</h3>
        {items.length > 0 && (
          <button
            type="button"
            className="btn-danger-ghost"
            onClick={onClearCart}
          >
            Xóa hết
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="cart-empty">
          Chưa có ly trà sữa nào trong giỏ. Hãy chọn món và tùy biến Size, Đường, Đá, Topping bên cạnh nhé!
        </div>
      ) : (
        <>
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.key} className="cart-item">
                <div className="cart-item-top">
                  <div className="cart-item-name">{item.productName}</div>
                  <button
                    type="button"
                    className="btn-danger-ghost"
                    onClick={() => onRemoveItem(item.key)}
                    title="Xóa món"
                  >
                    ✕
                  </button>
                </div>

                <div className="cart-item-meta">
                  Size {item.size} • Đường {item.sugarLevel} • {getIceLabel(item.iceLevel)}
                  {item.toppingNames?.length > 0 && (
                    <div>Topping: {item.toppingNames.join(", ")}</div>
                  )}
                </div>

                <div className="cart-item-bottom">
                  <div className="qty-stepper">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.key, -1)}
                      aria-label="Giảm số lượng"
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.key, 1)}
                      aria-label="Tăng số lượng"
                    >
                      +
                    </button>
                  </div>
                  <strong>{formatCurrency(item.unitPrice * item.quantity)}</strong>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-form">
            <input
              type="text"
              className="form-input"
              placeholder="Tên khách hàng (mặc định: Khách lẻ tại quầy)"
              value={customerInfo.customerName}
              onChange={(e) =>
                onChangeCustomerInfo("customerName", e.target.value)
              }
            />
            <input
              type="text"
              className="form-input"
              placeholder="Số điện thoại"
              value={customerInfo.customerPhone}
              onChange={(e) =>
                onChangeCustomerInfo("customerPhone", e.target.value)
              }
            />
            <input
              type="text"
              className="form-input"
              placeholder="Địa chỉ nhận hàng (mặc định: Nhận tại quán)"
              value={customerInfo.shippingAddress}
              onChange={(e) =>
                onChangeCustomerInfo("shippingAddress", e.target.value)
              }
            />
            <select
              className="form-input"
              value={customerInfo.paymentMethod}
              onChange={(e) =>
                onChangeCustomerInfo("paymentMethod", e.target.value)
              }
            >
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm.value} value={pm.value}>
                  {pm.label}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              className="form-input"
              placeholder="Ghi chú pha chế (nếu có)..."
              value={customerInfo.note}
              onChange={(e) => onChangeCustomerInfo("note", e.target.value)}
            />

            <div className="cart-total-row">
              <span>Tổng tạm tính:</span>
              <span className="cart-total-amount">{formatCurrency(totalAmount)}</span>
            </div>

            <button
              type="button"
              className="btn btn-success"
              style={{ width: "100%" }}
              onClick={onSubmitOrder}
              disabled={loading}
            >
              {loading ? "Đang gửi đơn hàng..." : "✅ Đặt hàng ngay"}
            </button>
          </div>
        </>
      )}
    </aside>
  );
}

