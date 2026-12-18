import { useEffect, useState } from "react";
import { orderService } from "../../services/orderService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency, getIceLabel } from "../../utils/formatters";

const ORDER_STATUSES = ["PENDING", "PREPARING", "SHIPPING", "COMPLETED", "CANCELLED"];
const PAYMENT_STATUSES = ["UNPAID", "PAID", "REFUNDED"];

export default function OrderManagePage() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadOrders = async () => {
    try {
      const data = await orderService.getAll();
      const sorted = [...data].sort((a, b) => b.id - a.id);
      setOrders(sorted);
      if (selectedOrder) {
        const refreshed = sorted.find((o) => o.id === selectedOrder.id);
        setSelectedOrder(refreshed || null);
      }
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách đơn hàng").message);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, payload) => {
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await orderService.updateStatus(orderId, payload);
      setSuccessMessage(`Đã cập nhật trạng thái đơn #${orderId}!`);
      await loadOrders();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể cập nhật trạng thái đơn").message);
    }
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm("Bạn có chắc muốn xóa đơn hàng này?")) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await orderService.remove(orderId);
      if (selectedOrder?.id === orderId) setSelectedOrder(null);
      setSuccessMessage("Đã xóa đơn hàng!");
      await loadOrders();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể xóa đơn hàng").message);
    }
  };

  return (
    <div>
      <div className="section-header">
        <h2>🧾 Quản lý Đơn hàng Trà Sữa ({orders.length})</h2>
      </div>

      {errorMessage && <div className="alert-error">{errorMessage}</div>}
      {successMessage && <div className="alert-success">{successMessage}</div>}

      <div className="panel-card">
        <div className="table-wrap">
          <table className="order-table" style={{ marginBottom: 0 }}>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>SĐT / Địa chỉ</th>
                <th>Tổng tiền</th>
                <th>Trạng thái đơn</th>
                <th>Thanh toán</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>{order.orderCode}</strong>
                    <div style={{ fontSize: "0.78rem", color: "#6e5a4f" }}>
                      {order.items?.length || 0} dòng món
                    </div>
                  </td>
                  <td>{order.customerName}</td>
                  <td>
                    <div>{order.customerPhone}</div>
                    <div style={{ fontSize: "0.8rem", color: "#6e5a4f" }}>
                      {order.shippingAddress}
                    </div>
                  </td>
                  <td>
                    <strong>{formatCurrency(order.totalAmount)}</strong>
                  </td>
                  <td>
                    <select
                      className="form-input"
                      style={{ minWidth: "135px" }}
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order.id, { status: e.target.value })
                      }
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div style={{ fontSize: "0.8rem", marginBottom: "4px" }}>
                      {order.paymentMethod}
                    </div>
                    <select
                      className="form-input"
                      style={{ minWidth: "110px" }}
                      value={order.paymentStatus}
                      onChange={(e) =>
                        handleStatusChange(order.id, { paymentStatus: e.target.value })
                      }
                    >
                      {PAYMENT_STATUSES.map((ps) => (
                        <option key={ps} value={ps}>
                          {ps}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: "5px 10px", fontSize: "0.84rem" }}
                        onClick={() => setSelectedOrder(order)}
                      >
                        Chi tiết
                      </button>
                      <button
                        type="button"
                        className="btn-danger-ghost"
                        onClick={() => handleDelete(order.id)}
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7}>Chưa có đơn hàng nào.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="panel-card">
          <div className="section-header" style={{ marginBottom: "12px" }}>
            <h3>Chi tiết đơn {selectedOrder.orderCode}</h3>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setSelectedOrder(null)}
            >
              Đóng
            </button>
          </div>

          <p style={{ marginTop: 0, color: "#6e5a4f" }}>
            Khách: <strong>{selectedOrder.customerName}</strong> • Ghi chú:{" "}
            {selectedOrder.note || "Không có"}
          </p>

          <table className="order-table" style={{ marginBottom: 0 }}>
            <thead>
              <tr>
                <th>Món</th>
                <th>Size</th>
                <th>Đường / Đá</th>
                <th>Topping</th>
                <th>SL</th>
                <th>Đơn giá</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {selectedOrder.items?.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.productName}</strong>
                  </td>
                  <td>{item.size}</td>
                  <td>
                    {item.sugarLevel} • {getIceLabel(item.iceLevel)}
                  </td>
                  <td>{item.toppings || "Không"}</td>
                  <td>{item.quantity}</td>
                  <td>{formatCurrency(item.unitPrice)}</td>
                  <td>
                    <strong>{formatCurrency(item.subtotal)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

