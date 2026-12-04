import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Header() {
  const { totalItemsCount } = useCart();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand">
          <span>🧋</span>
          <span>Trà Sữa Thành Phát</span>
        </Link>

        <nav className="nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            Trang chủ
          </NavLink>
          <NavLink
            to="/products"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            Thực đơn & Đặt món
          </NavLink>
          <NavLink
            to="/orders"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            Theo dõi đơn hàng
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            Quản trị (Admin)
          </NavLink>
          <Link to="/products" className="cart-badge-link" title="Xem giỏ hàng">
            <span>🛒 Giỏ hàng</span>
            <span className="cart-badge-count">{totalItemsCount}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
