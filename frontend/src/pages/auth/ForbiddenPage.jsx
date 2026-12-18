import { Link } from "react-router-dom";

export default function ForbiddenPage() {
  return (
    <main className="auth-page">
      <section className="auth-card forbidden-card">
        <div className="auth-icon">⛔</div>
        <h1>403 - Không có quyền truy cập</h1>
        <p>Tài khoản của bạn không thuộc quyền ADMIN cho trang này.</p>
        <Link className="btn btn-primary" to="/">Về trang chủ</Link>
      </section>
    </main>
  );
}
