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

