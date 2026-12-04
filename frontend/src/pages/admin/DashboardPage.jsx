import { useEffect, useState } from "react";
import { categoryService } from "../../services/categoryService";
import { orderService } from "../../services/orderService";
import { productService } from "../../services/productService";
import { toppingService } from "../../services/toppingService";
import { formatCurrency } from "../../utils/formatters";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    categories: 0,
    products: 0,
    toppings: 0,
    orders: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [categories, products, toppings, orders] = await Promise.all([
          categoryService.getAll(),
          productService.getAll(),
          toppingService.getAll(),
          orderService.getAll(),
        ]);
        setStats({
          categories: categories.length,
          products: products.length,
          toppings: toppings.length,
          orders: orders.length,
        });
        setRecentOrders([...orders].reverse().slice(0, 8));
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Không thể tải đầy đủ dữ liệu từ Backend Microservices."
        );
      }
    }
    loadDashboard();
  }, []);

  return (
    <div>
      <div className="section-header">
        <h2>📊 Tổng quan Quản trị Quán Trà Sữa</h2>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <span>Danh mục đồ uống</span>
          <strong>{stats.categories}</strong>
        </div>
        <div className="stat-card">
          <span>Món trà sữa</span>
          <strong>{stats.products}</strong>
        </div>
        <div className="stat-card">
          <span>Topping</span>
          <strong>{stats.toppings}</strong>
        </div>
        <div className="stat-card">
          <span>Tổng đơn hàng</span>
          <strong>{stats.orders}</strong>
        </div>
      </div>

      <div className="stat-card">
        <h3 style={{ marginTop: 0 }}>Đơn hàng gần đây</h3>
        {recentOrders.length === 0 ? (
          <p style={{ color: "#6e5a4f", marginBottom: 0 }}>
            Chưa có đơn hàng nào được tạo. Các chức năng CRUD chi tiết cho Admin sẽ được hoàn thiện ở Câu E.
          </p>
        ) : (
          <table className="order-table" style={{ marginBottom: 0 }}>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Thanh toán</th>
                <th>Trạng thái</th>
                <th>Tổng tiền</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>{order.orderCode}</strong>
                  </td>
                  <td>{order.customerName}</td>
                  <td>{order.paymentMethod}</td>
                  <td>{order.status}</td>
                  <td>
                    <strong>{formatCurrency(order.totalAmount)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

