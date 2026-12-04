import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { categoryService } from "../../services/categoryService";
import { inventoryService } from "../../services/inventoryService";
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
    revenue: 0,
    ingredients: 0,
    lowStock: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [categories, products, toppings, orders, ingredients, lowStock] =
          await Promise.all([
            categoryService.getAll(),
            productService.getAll(),
            toppingService.getAll(),
            orderService.getAll(),
            inventoryService.getAllIngredients().catch(() => []),
            inventoryService.getLowStock().catch(() => []),
          ]);

        const revenue = orders
          .filter((o) => o.status !== "CANCELLED")
          .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

        setStats({
          categories: categories.length,
          products: products.length,
          toppings: toppings.length,
          orders: orders.length,
          revenue,
          ingredients: ingredients.length,
          lowStock: lowStock.length,
        });
        setRecentOrders([...orders].sort((a, b) => b.id - a.id).slice(0, 6));
        setLowStockItems(lowStock);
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
          <span>Đơn hàng</span>
          <strong>{stats.orders}</strong>
        </div>
        <div className="stat-card">
          <span>Doanh thu tạm tính</span>
          <strong>{formatCurrency(stats.revenue)}</strong>
        </div>
        <div className="stat-card">
          <span>Nguyên liệu cảnh báo</span>
          <strong style={{ color: stats.lowStock > 0 ? "#c0392b" : "#2f6f4e" }}>
            {stats.lowStock} / {stats.ingredients}
          </strong>
        </div>
      </div>

      <div className="panel-card">
        <div className="section-header" style={{ marginBottom: "12px" }}>
          <h3>Đơn hàng gần đây</h3>
          <Link to="/admin/orders" className="btn btn-outline">
            Quản lý tất cả đơn →
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p style={{ color: "#6e5a4f", marginBottom: 0 }}>Chưa có đơn hàng nào.</p>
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
                  <td>
                    {order.paymentMethod} ({order.paymentStatus})
                  </td>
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

      {lowStockItems.length > 0 && (
        <div className="panel-card">
          <div className="section-header" style={{ marginBottom: "12px" }}>
            <h3>⚠️ Cảnh báo nguyên liệu sắp hết</h3>
            <Link to="/admin/inventory" className="btn btn-outline">
              Nhập kho ngay →
            </Link>
          </div>
          <table className="order-table" style={{ marginBottom: 0 }}>
            <thead>
              <tr>
                <th>Mã</th>
                <th>Tên nguyên liệu</th>
                <th>Còn lại</th>
                <th>Ngưỡng tối thiểu</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {lowStockItems.map((ing) => (
                <tr key={ing.id}>
                  <td>{ing.code}</td>
                  <td>{ing.name}</td>
                  <td>
                    {ing.quantityInStock} {ing.unit}
                  </td>
                  <td>
                    {ing.minQuantity} {ing.unit}
                  </td>
                  <td>
                    <span className="status-badge warn">{ing.status}</span>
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
