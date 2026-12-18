import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../services/api";

export default function RegisterPage() {
  const [form, setForm] = useState({ username: "", password: "", fullName: "", role: "USER" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await authApi.post("/auth/register", form);
      navigate("/login", { replace: true });
    } catch (ex) {
      setError(ex.response?.data?.message || "Đăng ký thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-icon">✨</div>
        <h1>Đăng ký tài khoản</h1>
        {error && <div className="auth-error">{error}</div>}
        <label>Tài khoản
          <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
        </label>
        <label>Họ và tên
          <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
        </label>
        <label>Mật khẩu
          <input type="password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        <button className="btn btn-primary auth-submit" disabled={loading}>{loading ? "Đang tạo..." : "Tạo tài khoản"}</button>
        <p>Đã có tài khoản? <Link to="/login">Đăng nhập</Link></p>
      </form>
    </main>
  );
}
