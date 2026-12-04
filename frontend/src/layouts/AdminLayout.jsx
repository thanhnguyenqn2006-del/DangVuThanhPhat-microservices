import { Link, NavLink, Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">🧋 Admin Quán Trà Sữa</div>
        <nav className="admin-nav">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? "active" : ""}`
            }
          >
            📊 Tổng quan (Dashboard)
          </NavLink>
          <NavLink
            to="/admin/categories"
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? "active" : ""}`
            }
          >
            📂 Quản lý Danh mục
          </NavLink>
          <NavLink
            to="/admin/products"
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? "active" : ""}`
            }
          >
            🧋 Quản lý Món trà sữa
          </NavLink>
          <NavLink
            to="/admin/toppings"
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? "active" : ""}`
            }
          >
            🫧 Quản lý Topping
          </NavLink>
          <NavLink
            to="/admin/orders"
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? "active" : ""}`
            }
          >
            🧾 Quản lý Đơn hàng
          </NavLink>
          <NavLink
            to="/admin/inventory"
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? "active" : ""}`
            }
          >
            📦 Quản lý Kho nguyên liệu
          </NavLink>

          <hr style={{ borderColor: "rgba(255,255,255,0.14)", width: "100%", margin: "8px 0" }} />

          <Link to="/products" className="admin-nav-link">
            🛍️ Trang đặt món (Client)
          </Link>
          <Link to="/" className="admin-nav-link">
            🏠 Về Trang chủ
          </Link>
        </nav>
      </aside>
      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  );
}
