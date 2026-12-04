import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { orderService } from "../../services/orderService";
import { formatCurrency, getIceLabel } from "../../utils/formatters";

export default function OrderSuccessPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const orderCodeParam = searchParams.get("code");

  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order && Boolean(orderCodeParam));
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrderByCode() {
      if (order || !orderCodeParam) return;
      try {
        setLoading(true);
        const data = await orderService.getByCode(orderCodeParam);
        setOrder(data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Không tìm thấy thông tin đơn hàng."
        );
      } finally {
        setLoading(false);
      }
    }
    loadOrderByCode();
  }, [order, orderCodeParam]);

  if (loading) {
    return <div className="success-card">Đang tải thông tin đơn hàng...</div>;
  }

  if (error || !order) {
    return (
      <div className="success-card">
        <div className="alert-error">
          {error || "Chưa có thông tin đơn hàng vừa tạo."}
        </div>
        <Link to="/products" className="btn btn-primary">
          Quay lại thực đơn đặt món
        </Link>
      </div>
    );
  }

  return (
    <div className="success-card">
      <div className="success-banner">
        <h2 style={{ margin: "0 0 6px" }}>🎉 Đặt món thành công!</h2>
        <div>
          Mã đơn hàng của bạn: <strong>{order.orderCode}</strong> (ID #{order.id})
        </div>
      </div>

      <div className="info-grid">
        <div>
          <strong>Khách hàng:</strong> {order.customerName}
        </div>
        <div>
          <strong>Số điện thoại:</strong> {order.customerPhone}
        </div>
        <div>
          <strong>Địa chỉ nhận:</strong> {order.shippingAddress}
        </div>
        <div>
          <strong>Thanh toán:</strong> {order.paymentMethod} ({order.paymentStatus})
        </div>
        <div>
          <strong>Trạng thái đơn:</strong> {order.status}
        </div>
        <div>
          <strong>Ghi chú:</strong> {order.note || "Không có"}
        </div>
      </div>

      <table className="order-table">
        <thead>
          <tr>
            <th>Món trà sữa</th>
            <th>Tùy chọn pha chế</th>
            <th>SL</th>
            <th>Đơn giá</th>
            <th>Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {order.items?.map((item) => (
            <tr key={item.id}>
              <td>
                <strong>{item.productName}</strong>
              </td>
              <td>
                Size {item.size} • Đường {item.sugarLevel} •{" "}
                {getIceLabel(item.iceLevel)}
                {item.toppings && (
                  <div style={{ fontSize: "0.82rem", color: "#6e5a4f" }}>
                    Topping: {item.toppings}
                  </div>
                )}
              </td>
              <td>{item.quantity}</td>
              <td>{formatCurrency(item.unitPrice)}</td>
              <td>
                <strong>{formatCurrency(item.subtotal)}</strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="cart-total-row" style={{ marginBottom: "20px" }}>
        <span>Tổng thanh toán:</span>
        <span className="cart-total-amount">{formatCurrency(order.totalAmount)}</span>
      </div>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <Link to="/products" className="btn btn-primary">
          🧋 Đặt thêm đơn mới
        </Link>
        <Link to="/" className="btn btn-outline">
          🏠 Về Trang chủ
        </Link>
      </div>
    </div>
  );
}

