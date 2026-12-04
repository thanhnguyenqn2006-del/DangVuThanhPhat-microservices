import { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency, getIceLabel } from "../../utils/formatters";

export default function OrderTrackingPage() {
  const [orderCode, setOrderCode] = useState("");
  const [searchedOrder, setSearchedOrder] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadRecent() {
      try {
        const data = await orderService.getAll();
        setRecentOrders([...data].sort((a, b) => b.id - a.id).slice(0, 8));
      } catch {
        // Ignore initial list failure so search still works independently
      }
    }
    loadRecent();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    const code = orderCode.trim();
    if (!code) {
      setError("Vui lòng nhập mã đơn hàng (VD: ORD-BB0AEB4B)");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const data = await orderService.getByCode(code);
      setSearchedOrder(data);
    } catch (err) {
      setSearchedOrder(null);
      setError(extractApiError(err, "Không tìm thấy đơn hàng").message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="section-header">
        <h2>🔎 Theo dõi Đơn hàng Trà Sữa</h2>
      </div>

      <div className="panel-card">
        <form
          onSubmit={handleSearch}
          style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}
        >
          <input
            type="text"
            className="search-input"
            style={{ flex: 1 }}
            placeholder="Nhập mã đơn hàng (VD: ORD-BB0AEB4B)..."
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Đang tra cứu..." : "Tra cứu đơn"}
          </button>
        </form>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {searchedOrder && (
        <div className="panel-card">
          <h3>Kết quả tra cứu: {searchedOrder.orderCode}</h3>
          <div className="info-grid">
            <div>
              <strong>Khách hàng:</strong> {searchedOrder.customerName}
            </div>
            <div>
              <strong>Trạng thái đơn:</strong>{" "}
              <span className="status-badge info">{searchedOrder.status}</span>
            </div>
            <div>
              <strong>Thanh toán:</strong> {searchedOrder.paymentMethod} (
              {searchedOrder.paymentStatus})
            </div>
            <div>
              <strong>Tổng tiền:</strong>{" "}
              <strong>{formatCurrency(searchedOrder.totalAmount)}</strong>
            </div>
          </div>

          <table className="order-table" style={{ marginBottom: 0 }}>
            <thead>
              <tr>
                <th>Món trà sữa</th>
                <th>Tùy chọn pha chế</th>
                <th>SL</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {searchedOrder.items?.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.productName}</strong>
                  </td>
                  <td>
                    Size {item.size} • Đường {item.sugarLevel} •{" "}
                    {getIceLabel(item.iceLevel)}
                    {item.toppings && ` • Topping: ${item.toppings}`}
                  </td>
                  <td>{item.quantity}</td>
                  <td>{formatCurrency(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="panel-card">
        <h3>Đơn hàng gần đây tại quán</h3>
        <div className="table-wrap">
          <table className="order-table" style={{ marginBottom: 0 }}>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Trạng thái</th>
                <th>Thanh toán</th>
                <th>Tổng tiền</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>{order.orderCode}</strong>
                  </td>
                  <td>{order.customerName}</td>
                  <td>
                    <span className="status-badge info">{order.status}</span>
                  </td>
                  <td>
                    {order.paymentMethod} ({order.paymentStatus})
                  </td>
                  <td>
                    <strong>{formatCurrency(order.totalAmount)}</strong>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "4px 10px", fontSize: "0.84rem" }}
                      onClick={() => {
                        setOrderCode(order.orderCode);
                        setSearchedOrder(order);
                        setError("");
                      }}
                    >
                      Xem chi tiết
                    </button>
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={6}>Chưa có đơn hàng nào.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

